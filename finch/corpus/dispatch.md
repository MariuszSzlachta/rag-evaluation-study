# Dispatch settings

The Finch queue service runs release 2.4 in the standard region.
A worker can hold at most eight active jobs at once. The dispatcher
keeps additional jobs in the ready queue until a slot opens. The
limit applies per worker, even when multiple teams share a queue.
