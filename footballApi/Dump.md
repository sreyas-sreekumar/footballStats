| **Architectural Layer**                   | **Error Handling Strategy**                                                                               | **Code Action**                                |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| **API Client Service** (`footballApi.js`) | Catches network/HTTP errors, logs details, and throws a clean domain error.                               | `throw new Error('API Sync Failed')`           |
| **Background Worker** (`ingestion.js`)    | Catches service error, aborts database transaction cleanly, and alerts monitoring/retries.                | `try { ... } catch (err) { logAndAbort() }`    |
| **Express Route Handler** (`routes/*.js`) | Catches errors from services/DB and translates them to HTTP response codes (`500 Internal Server Error`). | `res.status(500).json({ error: err.message })` |
### Production Software Engineering Application

This pattern implements **ETL (Extract, Transform, Load)** architecture:

- **Extract:** Fetch raw JSON from Football-Data.org via `footballApi.js`.
    
- **Transform:** Map `team.crest` $\rightarrow$ `logo_url` and extract `team.id` $\rightarrow$ `external_id`.
    
- **Load:** Execute parameterized upserts into PostgreSQL.
    

In production microservices, ETL pipelines ensure your primary application database remains the single source of truth, isolating your system from external API downtime or schema migrations.


### Interview Relevance & Technical Screen Context

- **Common Database/System Design Question:** _"How do you handle background data synchronization from a third-party API without corrupting existing database records or throwing primary key violations?"_
    
    - **Winning Answer:** _"By enforcing unique constraints on an external reference ID column (`external_id`) and using PostgreSQL's `ON CONFLICT DO UPDATE` upsert syntax inside an idempotent background worker process."_

const pool = require('../db');
const { fetchPremierLeagueTeams } = require('./footballApi');

async function syncPremierLeagueTeams() {
  console.log('🔄 [Ingestion Worker] Starting team sync from External API...');

  try {
    const teams = await fetchPremierLeagueTeams();
    let syncedCount = 0;

    for (const team of teams) {
      const query = `
        INSERT INTO teams (external_id, name, logo_url, updated_at)
        VALUES ($1, $2, $3, NOW())
        ON CONFLICT (external_id) 
        DO UPDATE SET 
          name = EXCLUDED.name,
          logo_url = EXCLUDED.logo_url,
          updated_at = NOW()
        RETURNING *;
      `;

      const values = [team.id, team.name, team.crest];
      await pool.query(query, values);
      syncedCount++;
    }

    console.log(`✅ [Ingestion Worker] Successfully synced ${syncedCount} teams to PostgreSQL!`);
    return syncedCount;
  } catch (err) {
    console.error('❌ [Ingestion Worker] Ingestion failed:', err.message);
    throw err;
  }
}

module.exports = {
  syncPremierLeagueTeams,
};



### Production Software Engineering Application

This pattern is standard for **Batch Jobs & One-Off Container Tasks**:

- In production platforms (AWS ECS Tasks, Kubernetes CronJobs, Docker containers), background synchronization tasks run as isolated container executions rather than inside the main HTTP server process.
    
- Container orchestrators monitor the exit code (`0` vs `1`) to determine whether the batch job succeeded or if it should alert engineers and trigger automatic retries.

### Interview Relevance & Technical Screen Context

- **Common Question:** _"Why would a standalone database script hang in the terminal even after all queries complete, and how do you fix it?"_
    
    - **Winning Answer:** _"The Node.js event loop remains active because the PostgreSQL connection pool holds open TCP sockets. You resolve it by calling `pool.end()` to drain connection handles cleanly or terminating the process via `process.exit(0)` once execution finishes."_

**Backend & System Design Interviews:** A staple question for backend placements and graduate schemes is: _"Walk me through the Cache-Aside pattern, and explain why setting a TTL (Time-To-Live) is mandatory."_

- **Winning Answer:** _"On a read, the service checks Redis first. On a cache miss, it queries PostgreSQL, serializes the row into Redis with a TTL via `SETEX`, and returns the response. Setting a TTL prevents unbounded RAM growth and guarantees eventual consistency so stale records expire automatically."_

- **Interview Classic:** In computer science, cache invalidation is famous as one of the hardest problems in distributed systems. Backend interviewers frequently ask: _"When your database updates via a background worker or `PUT`/`POST` route, how do you prevent Redis from serving stale data?"_
    
    - **Winning Answer:** _"We combine two layers: active cache invalidation (`DEL` on specific aggregate keys like `teams:all`) immediately after the database transaction succeeds, paired with a bounded TTL (`SETEX`) on entity keys so no stale record can persist indefinitely."_