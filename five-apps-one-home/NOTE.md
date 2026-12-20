# Product note — Five Apps, One Home

## The problem
People currently jump between separate tools for projects, clients, finance, hiring and sales. The unified workspace gives them one navigation model, shared visual patterns and a cross-functional Home screen.

## Decisions
- **Home is an action layer, not a second copy of five dashboards.** It shows the most urgent cross-functional items and makes the next owner explicit.
- **Client context is consolidated.** Before a call, the user sees the latest client message first, then project delivery, finance, hiring and sales context, followed by a practical agenda.
- **Role-aware navigation reduces noise.** The Editor example only sees Projects and Clients. The Studio manager sees all five workspaces.
- **One design system keeps the product coherent.** Tokens and reusable patterns are documented on a dedicated page and reused throughout the screens.

## Waiting-state language
- **Waiting on us:** the studio owns the next action (for example, revising a homepage direction).
- **Waiting on client:** the client needs to provide feedback, approval or payment information.

## Prototype scope
This is a frontend-only prototype. All company names, people, figures and messages are fictional. The role switch is a navigation demonstration, not real access control. No data is persisted except the selected colour theme.
