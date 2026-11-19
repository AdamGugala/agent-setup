---
name: docker-container-runtime
description: Start a required local Docker container or Compose service that is stopped, verify its actual state and published ports, and diagnose host-port conflicts without stopping unrelated workloads. Use when a development task needs an existing containerized dependency to run; on a conflict, identify the owner and propose a verified free alternative port instead of killing or replacing the other service. Do not use for production deployments, image upgrades, cleanup, or destructive volume operations.
---

# Docker container runtime

Use this skill only when the current task actually requires a local container.
Do not start databases, services, or watchers for static inspection.

## 1. Resolve the exact container or Compose service

**When:** the current development task requires a local container to run.

1. From the project directory, list configured services and current state:

   ```text
   docker compose config --services
   docker compose ps -a
   ```

2. Read the effective Compose configuration to identify the exact service, dependencies, project name, volumes, healthcheck, and published ports. If the project does not use Compose, resolve one exact container with `docker ps -a --format '{{.ID}}\t{{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'`. Do not guess from an image name when several containers match.

**Done:** one exact target, its dependencies, volumes, healthcheck and published ports are identified.

## 2. Start only the required target and verify its state

**When:** the identified container or service is stopped and the task requires it.

1. For Compose, start the named service and inspect it:

   ```text
   docker compose up -d <service>
   docker compose ps <service>
   ```

   For an existing standalone stopped container:

   ```text
   docker start <exact-container>
   docker inspect --format '{{json .State}}' <exact-container>
   ```

2. `docker compose up -d <service>` may start declared dependencies; report those as part of the result. Do not use `docker compose down`, `docker rm`, `docker prune`, volume deletion, or forced recreation as a startup shortcut.

3. After start, verify the actual status, health when configured, and published host port. A successful CLI exit is not enough if the container immediately exits or becomes unhealthy.

**Done:** actual state, configured health and effective host port are checked, or the startup failure is identified.

## 3. Resolve a host-port conflict without disruption

**When:** startup fails because a host port is allocated.

1. Extract the exact host port and protocol from the effective Compose config
   and Docker error.
2. Identify the current owner without changing it:

   ```text
   docker ps --filter publish=<port> --format '{{.ID}}\t{{.Names}}\t{{.Ports}}'
   lsof -nP -iTCP:<port> -sTCP:LISTEN
   ```

3. Check nearby candidate ports with both Docker and `lsof`; do not call a port
   free from one source alone.
4. If the owner is the already-running target service, report that the service
   is available instead of starting a duplicate.
5. Otherwise leave the owner running. Propose one verified free host port and
   the exact minimal way to use it:
   - set the repository's existing host-port environment variable for the
     command, if supported; or
   - propose the precise Compose mapping/configuration change needed.
6. State every dependent connection value that would change, such as
   `DATABASE_PORT`, API URL, Adminer URL, or test configuration. Wait for the
   user's decision before persisting a new mapping or launching on the
   alternative port.

Do not automatically stop an unrelated container or process, even if it looks
stale. Do not silently choose a random port: the user and application must know
the actual endpoint.

**Done:** the existing owner remains untouched, and either the target is already available or a verified alternative awaits the user's decision.

## 4. Report the usable endpoint or blocker

**When:** startup or conflict diagnosis has reached a result.

1. Return the service/container name, final state/health, effective published port, and whether dependencies were also started.
2. State any remaining action needed to point the application at it.
3. If startup failed, include the first relevant error rather than an unbounded log dump.

**Done:** the user has the verified endpoint or concrete blocker, not just a successful CLI exit.
