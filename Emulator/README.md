# Casanet Emulator

## Local LAN test setup

This emulator serves its UI on port `3001` and proxies browser `/api/*` requests to the Casanet backend defined by `CASANET_API_URL`.

For the current home-network setup:

1. Copy `.env.example` to `.env`.
2. Keep `CASANET_API_URL=http://192.168.51.110:8080` if that is the machine hosting Casanet on your LAN.
3. Run `npm install`.
4. Run `npm start`.
5. Open `http://<machine-running-emulator>:3001` from the Raspberry Pi browser.

## Quick checks

- Emulator health: `http://<machine-running-emulator>:3001/health`
- Casanet API from the Pi: `http://192.168.51.110:8080`

## Switching environments

- Same machine as Casanet: `CASANET_API_URL=http://localhost:8080`
- Different machine on same LAN: `CASANET_API_URL=http://<casanet-host-ip>:8080`
- Real server: set `CASANET_API_URL` to the server hostname or IP
