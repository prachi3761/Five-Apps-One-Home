# Five Apps, One Home — Northstar

A responsive studio operations workspace that brings **Projects, Clients, Finance, Hiring and Sales** into one consistent interface. Built from scratch with HTML, CSS and JavaScript; no build step or backend is required.

## Product decisions

- **One home:** the Home screen combines cross-team priorities, outstanding client actions, studio-owned actions and a pulse from each workspace.
- **Clear hand-offs:** every priority and client-call agenda item is labelled **Waiting on us** or **Waiting on client**. The client call page puts the latest client message in a pinned, above-the-fold message panel.
- **Role-aware navigation:** use the **View as** selector in the top bar. Studio manager sees all five workspaces; Editor sees only Projects and Clients, plus Home and Design system.
- **Shared design language:** the Design system page documents colour tokens, typography, spacing and eight reusable component patterns. The same visual tokens and components are used across Home and the client call page.

## Screens

1. **Home:** a cross-functional attention list, waiting-on-client vs waiting-on-us summary, upcoming client call and department pulse.
2. **Before the client call:** Acme Studio account summary combining Projects, Finance, Hiring and Sales context. The latest client message is visible near the top without scrolling, followed by account details and a suggested agenda.
3. **Design system:** colour palette, type scale, spacing scale and examples of button, input, table row, status tag, card, tabs, empty state and alert.
4. **Workspace modules:** Projects, Clients, Finance, Hiring and Sales pages with representative sample information.

## Run locally

No install needed. From this folder run:

```bash
python3 -m http.server 8000
# or: npx serve .
```

Open `http://localhost:8000`.

## Interactions to try

- Use the left navigation to move between the five workspaces.
- Change **View as** to **Editor** to see restricted navigation (Projects and Clients only). Switch back to Studio manager to restore all five.
- Toggle the moon/sun control to switch light and dark themes. The choice is saved in local storage.
- Open **Before the client call** from the Home screen or Clients list, then try Acme, Bloom and Northwind. Health score, statuses and agenda are all data-driven per client.
- Use the browser back and forward buttons; each screen has its own URL hash (for example `#finance`).
- Search the Projects table using its search field.
- Resize to phone width and open navigation using the menu button.

## Sample data and assumptions

This is a self-contained frontend prototype with clearly fictional sample data and figures. It does not connect to a backend or external finance, ATS, CRM or project-management systems. The client call page uses one illustrative client (Acme Studio) and combines relevant sample records from all five areas. The role selector demonstrates navigation permissions in the UI; it is not an authentication or security boundary.

## AI use

I used an AI assistant to help structure the product requirements, draft sample interface content and implement/refine responsive HTML, CSS and JavaScript. I reviewed the information architecture and interaction requirements, and the sample data is fictional.

## Deployment

Live site: _add your URL here after deploying_.

Deploy this folder as a static site on GitHub Pages, Netlify or Vercel. For GitHub Pages, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
