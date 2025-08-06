Milestone 1: Infra & Dev Setup

Goal: Get your core services standing up locally under Docker-Compose or Kubernetes.
	•	Deliverables:
	•	Docker-Compose (or Helm) config for Appwrite, Colyseus, Mediasoup, coturn, nginx/Traefik.
	•	TLS termination (Let’s Encrypt staging) via nginx/Traefik.
	•	Verify each service’s health endpoint.
	•	Outcome: You can docker-compose up and see “OK” for Appwrite, Colyseus, Mediasoup, coturn.

⸻

Milestone 2: Flutter Skeleton & Auth

Goal: Scaffold your Flutter app and wire up user signup/login.
	•	Deliverables:
	•	New Flutter project with “Login / Register” screens.
	•	Integration with Appwrite Dart SDK for email+password auth.
	•	Persisted session and simple “Welcome, ” home screen.
	•	Outcome: Users can create accounts and stay logged in across app restarts.

⸻

Milestone 3: Lobby & Matchmaking

Goal: Let logged-in users create/join game rooms and see who’s inside.
	•	Deliverables:
	•	“Create Room” & “Join Room” UI.
	•	Appwrite Realtime subscription to room documents: shows list of players.
	•	Basic Colyseus handshake: Flutter client connects to your five_crowns room but doesn’t yet sync game state.
	•	Outcome: Multiple clients see each other in the same room in near-real time.

⸻

Milestone 4: Core Card-Game Logic

Goal: Implement Five Crowns rules server-side and sync state.
	•	Deliverables:
	•	FiveCrownsRoom in Colyseus: deck shuffle, deal, play validation, turn rotation.
	•	Flutter client renders hands, discard pile, and “Play Card” buttons.
	•	State patching: when one player plays a card, all UIs update.
	•	Outcome: Two devices in a room can play a full round of Five Crowns with correct turn-order and rule enforcement.

⸻

Milestone 5: Basic Video Pipeline

Goal: Get camera streams flowing through Mediasoup (no spotlight logic yet).
	•	Deliverables:
	•	Flutter UI using flutter_webrtc: capture & render local video.
	•	Signaling via simple WebSocket or Colyseus messages to create/connect transports.
	•	Produce your own video, and consume one other peer’s feed.
	•	Outcome: Every client sees everyone else’s camera in a small grid.

⸻

Milestone 6: Spotlight Turn–Based Switching

Goal: Only show the active player’s video at full resolution.
	•	Deliverables:
	•	Colyseus emits a { type: 'spotlight', clientId } message on turn change.
	•	Flutter app tears down non-active consumers and consumes only the spotlighted producer.
	•	Optionally render inactive streams as low-res thumbnails or hide them.
	•	Outcome: When Player A’s turn starts, everyone sees only A in HD; then it switches seamlessly to B, etc.

⸻

Milestone 7: UX Polish & Bandwidth Optimization

Goal: Make the game feel smooth and conserve data.
	•	Deliverables:
	•	Animated card-dealing, turn highlights, and video transition fades.
	•	Pause or downscale non-active streams to < 240p when not spotlighted.
	•	Error handling for reconnects (Appwrite, Colyseus, WebRTC).
	•	Outcome: A polished “as if in the same room” feel, stable under spotty networks.

⸻

Milestone 8: Testing, CI/CD & Deployment

Goal: Harden, automate, and deploy to production.
	•	Deliverables:
	•	Unit tests for Colyseus room logic; widget tests for Flutter UI flows.
	•	CI pipeline (GitHub Actions, GitLab CI) to build Docker images and Flutter artifacts.
	•	Production deployment scripts (Terraform, Ansible, or GitOps) for your cloud/VPS.
	•	Outcome: One-button deploy of your entire stack and app, plus regression tests to catch future breakages.

⸻

Milestone 9: Extras & Scaling (Optional)
	•	Chat & Emojis: In-game messaging via Appwrite Realtime.
	•	Leaderboards: Persist scores in Appwrite + simple Flutter dashboard.
	•	Autoscaling: Horizontal pods for Mediasoup and Colyseus behind a load-balancer.
	•	Monitoring: Prometheus/Grafana for WebSocket and SFU metrics.




1.	Appwrite
	•	Provides user signup/login, roles, and a real-time database for lobby/match documents.
	•	Hosts Cloud Functions for any secure shuffle/deal or turn-validation logic you don’t want exposed on clients.
	2.	Colyseus
	•	Runs your authoritative match engine: room creation, player joins, move validation, state sync.
	•	Exposes a WebSocket API that your Flutter client (colyseus.dart) talks to for ultra-low-latency turn updates.
	3.	Mediasoup + coturn
	•	Mediasoup inside a container handles all SFU duties. Clients publish their camera streams here.
	•	coturn sits alongside to broker peer connections when direct (P2P) fails.
	•	On each turn change, your game logic calls Mediasoup’s REST API to “spotlight” (promote) the new active peer—so only their HD stream is forwarded at full bitrate.
	4.	Networking & Security
	•	Use nginx or Traefik to terminate TLS (Let’s Encrypt) and route:
	•	api.yourdomain.com → Appwrite
	•	ws.yourdomain.com → Colyseus
	•	video.yourdomain.com → Mediasoup coturn
	•	Configure CORS and WebSocket origins appropriately.