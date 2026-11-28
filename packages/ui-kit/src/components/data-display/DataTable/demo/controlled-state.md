## Controlled state composition

Sorting, column filters, and pagination can be controlled together without replacing unrelated DataTable state. Each slice uses TanStack Table's `state` value plus its matching `on…Change` callback.
