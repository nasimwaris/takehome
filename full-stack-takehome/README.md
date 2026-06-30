# Build Profile from Ticker - Full-Stack Assignment

## Architecture & Tech Stack

- **Frontend:** React (Vite) + Tailwind CSS + Lucide Icons. I used a custom hook (`useProfileBuild.js`) to decouple the state management and API polling logic from the UI components. This keeps the UI clean and strictly focused on presentation and review interactions.
- **Backend:** Node.js (Express). It serves as a proxy to the external data service (stub) and manages cross-origin requests. It also implements an in-memory datastore to simulate the persistence layer (DynamoDB/S3).
- **Service Stub:** The provided Python stub was used initially but was ported to a Node.js equivalent (`node_stub.js`) to ensure it runs seamlessly in the local JavaScript-only environment without requiring a specific Python installation.

## Async Approach Chosen

I chose **Polling** (every 1.5 seconds) over WebSockets/Streaming. 
**Why?**
1. **Simplicity and Reliability:** Polling is robust and handles temporary network drops gracefully without requiring complex reconnection logic like WebSockets.
2. **Server Load:** Since the job takes ~40s, polling every 1.5s only generates ~26 requests per job, which is very light for the backend while still providing smooth real-time progress updates to the user.
3. **UX:** The polling seamlessly feeds a smooth CSS-transitioned progress bar on the frontend, ensuring the user doesn't feel like the screen is frozen.

## Handling the Hard Cases

- **Long-Running Job UX:** The frontend displays an engaging progress bar with clear messaging indicating that data is being assembled. It disables the input to prevent duplicate requests.
- **Low Confidence Fields:** Fields with confidence below 0.6 are visually flagged with a yellow warning border and icon. The "Accept Safe Fields" bulk action intentionally skips these fields, forcing the user to manually review and explicitly accept, edit, or reject them.
- **Conflicting Fields:** For fields returning a `conflict: true` (e.g., Shares Outstanding), the UI renders a set of radio buttons displaying the candidates side-by-side. The user is required to select one candidate as the source of truth before the field can be accepted.
- **Partway Failures (`FAILCO`):** If the job fails mid-way, the polling hook catches the failed status. The UI halts the progress bar, displays the specific error message, and presents a "Retry" button to easily restart the job without losing context.
- **Persistence & Reloads:** Once a profile is saved, the backend stores it. If the user enters the same ticker again, the backend intercepts it and immediately returns the saved profile, skipping the 40s wait and preserving their accepted/edited state.

## What I'd Do With More Time

1. **Persistent Database:** Replace the in-memory `savedProfiles` object in the Express backend with actual MongoDB/PostgreSQL or DynamoDB integrations.
2. **Advanced Conflict Resolution:** Allow users to merge data from two conflicting sources manually rather than just picking one.
3. **Optimized Polling:** Implement exponential backoff for polling if the wait times get longer than expected.
4. **Server-Sent Events (SSE):** If real-time streaming of individual fields (as they are found) was required, I would upgrade from HTTP Polling to SSE for a more granular streaming experience.
5. **Testing:** Add Jest/React Testing Library unit tests specifically targeting the unhappy paths (FAILCO, conflicts, missing data) to ensure regressions don't occur.

## How to Run Locally

1. **Start the Data Stub:**
   ```bash
   cd backend
   node node_stub.js
   ```
2. **Start the Express Backend:**
   ```bash
   cd backend
   node server.js
   ```
3. **Start the React Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```
4. Open `http://localhost:5173` and enter a ticker like `AAPL` or `FAILCO`.
