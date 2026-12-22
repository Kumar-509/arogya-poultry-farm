# Docker client demo

The Docker image builds the Next.js app in isolated demo mode. It uses synthetic accounts and in-memory tables. It does not connect to Supabase, send receipt emails, or charge payments. Use fictional details throughout testing. Data is shared within one container and resets when the container restarts. Delivery tracking is stored in the container's writable data directory and disappears when the container is replaced.

## Build and run

Install and start Docker Desktop, then open PowerShell in the `store` directory.

```powershell
docker compose up --build -d
docker compose logs client-demo
```

Open [the local demo](http://localhost:3000). The logs print the generated password for username `client`. The admin PIN is `2468` and the delivery PIN is `1357`. These PINs are for the isolated demo only. Set `DEMO_ACCESS_PASSWORD` before starting Compose to supply your own access password.

```powershell
docker build -t arogya-client-demo:latest .
docker run --rm -p 3000:3000 --name arogya-demo arogya-client-demo:latest
```

To transfer the built image to another machine, export and import it with Docker.

```powershell
docker save -o arogya-client-demo.tar arogya-client-demo:latest
docker load -i arogya-client-demo.tar
```

## Share with a client

Deploy the Dockerfile to a container hosting service and expose port 3000 over HTTPS. Set a strong `DEMO_ACCESS_PASSWORD` in the host's environment and share it separately with the client. The host supplies the public URL. Build with `NEXT_PUBLIC_SITE_URL` set to that URL when available for correct metadata. Run one instance because demo state is local to the process. Keep production credentials out of the deployment.

For a temporary local preview, Cloudflare Quick Tunnels can expose the protected local service. Run `cloudflared tunnel --url http://localhost:3000` after the container starts. The printed HTTPS URL works while the computer, container and tunnel remain running. Anyone with the URL and password can access the shared demo, including staff portals. Stop the tunnel when testing ends. See [Cloudflare Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/).

## Suggested checks

- Browse the shop, add a pack, and complete checkout using fictional details. Online payment choices are simulated.
- Create a demo customer account and save an address.
- Open Admin, enter the demo PIN, and inspect the order and store settings.
- Open the delivery portal, enter the demo PIN, and update the order. Use the delivery OTP shown after checkout to mark it delivered.
- Check order tracking with the generated order code.

## Stop

```powershell
docker compose down
```

This image is for client acceptance testing. A production deployment needs separately configured authentication, persistent storage, payment verification and operational security review.
