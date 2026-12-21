# Delivery protocol

In Finch 2.4, a failed delivery on a queue with no customer override
in the standard region gets five retries by default. The initial
attempt does not count towards that number. This release treats
the protocol and operations handbook as equal in authority.
