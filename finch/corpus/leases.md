# Worker leases

In Finch 2.4 a worker renews its lease every thirty seconds. A
worker that loses its lease must stop processing the job and drop
its local copy. Lease renewal is independent of dashboard refresh.
