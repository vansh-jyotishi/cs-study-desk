# Deploy on AWS (Free plan)

This runs the whole site (Nginx frontend, Spring Boot backend, MySQL) on one
small AWS server with Docker Compose, the same way it runs on your computer.

## Before you start: how the AWS Free plan works

- New accounts get **$100 in credits**, plus up to **$100 more** for finishing
  the tasks in the "Explore AWS" widget in the console. Do those tasks.
- The Free plan lasts **6 months** or until the credits run out, whichever is first.
- When it ends, AWS **suspends the account**. Your server and data are kept for
  90 days. If you don't upgrade to a paid plan in that time, everything is deleted.
  Back up the database before month 6 (see "Backups" below).
- Rough cost of this setup in Mumbai (my estimate, check the Billing page):
  t3.small server about $16/month, public IP about $3.65/month, 20 GB disk about
  $2/month, so **about $22/month**. $200 of credits covers the full 6 months;
  $100 alone covers about 4 months.

## 1. Create the AWS account (you do this)

1. Sign up at https://aws.amazon.com/free and choose the **Free plan**.
2. In the top-right region menu, pick **Asia Pacific (Mumbai) ap-south-1**
   (closest to India, so the site is fastest there).
3. Search **Billing and Cost Management > Budgets**, create a "Zero spend" or
   "$5 monthly" budget so AWS emails you if anything starts costing money.

## 2. Launch the server

EC2 > **Launch instance**:

| Setting | Value |
|---|---|
| Name | `cs-study-desk` |
| OS image | **Ubuntu Server 24.04 LTS** (64-bit x86) |
| Instance type | **t3.small** (2 GB RAM, Free-plan eligible). t3.micro (1 GB) is too small for Java + MySQL. |
| Key pair | Create new, type ED25519, format `.pem`. Save the file somewhere safe, e.g. `C:\Users\Vansh\.ssh\cs-study-desk.pem`. Never share it. |
| Network | Allow **SSH** from **My IP**. Tick **Allow HTTP traffic from the internet**. |
| Storage | **20 GB gp3** |

Click **Launch**. When it shows "Running", copy its **Public IPv4 address**.

Optional: EC2 > Elastic IPs > Allocate, then Associate it with the server.
That keeps the same IP if you stop and start the server (otherwise the IP changes).

## 3. Connect to the server

Easiest: EC2 > select the server > **Connect** > **EC2 Instance Connect** > Connect.
A terminal opens in your browser.

Or from Windows PowerShell:

```powershell
ssh -i C:\Users\Vansh\.ssh\cs-study-desk.pem ubuntu@<PUBLIC-IP>
```

## 4. Install Docker and get the code

On the server:

```bash
git clone https://github.com/vansh-jyotishi/cs-study-desk.git
cd cs-study-desk
bash deploy/aws/setup-server.sh
exit
```

Reconnect (step 3), then `cd cs-study-desk`.

If the GitHub repo is **private**, `git clone` asks for a username and password.
Use your GitHub username and a personal access token (GitHub > Settings >
Developer settings > Fine-grained tokens, read-only access to this repo) as the
password. Or make the repo public; `.env` is in `.gitignore`, so your keys are
not in it.

## 5. Add your secrets on the server

Your `.env` is not in Git, so create it on the server:

```bash
cp .env.example .env
nano .env
```

Fill in:

- `MYSQL_ROOT_PASSWORD`, `MYSQL_PASSWORD`: new long random passwords.
- `AUTH_SECRET`: run `openssl rand -hex 32` and paste the result.
- `GROQ_API_KEYS`, `YOUTUBE_API_KEY`: your keys.
- `FRONTEND_PORT=80` (important: the site must listen on port 80 on the server).

Save with Ctrl+O, Enter, then Ctrl+X. Keep these keys only in this file.

## 6. Start the site

```bash
docker compose -f docker-compose.yml -f deploy/aws/docker-compose.aws.yml up -d --build
```

The first build takes 5 to 10 minutes on this small server. Check it:

```bash
docker compose ps
docker compose logs -f backend      # Ctrl+C to stop watching
```

When the backend log says `Started StudentLearningPlatformApplication`, open
`http://<PUBLIC-IP>` in your browser.

## Updating the site later

Push your changes to GitHub from your computer, then on the server:

```bash
cd cs-study-desk
bash deploy/aws/update.sh
```

## Backups (do this before month 6)

```bash
docker exec slp-database sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" student_learning' > backup.sql
docker cp slp-backend:/app/data/generated-courses.json ./generated-courses.json
```

Download both to your computer (PowerShell):

```powershell
scp -i C:\Users\Vansh\.ssh\cs-study-desk.pem ubuntu@<PUBLIC-IP>:cs-study-desk/backup.sql .
scp -i C:\Users\Vansh\.ssh\cs-study-desk.pem ubuntu@<PUBLIC-IP>:cs-study-desk/generated-courses.json .
```

## If something goes wrong

- **Site doesn't open:** check the security group allows HTTP (port 80) from
  0.0.0.0/0, and that `.env` has `FRONTEND_PORT=80`.
- **Build stops with "Killed":** the server ran out of memory. Check swap is on
  with `free -h` (should show 2.0Gi swap). Run `bash deploy/aws/setup-server.sh` again.
- **Backend keeps restarting:** `docker compose logs backend` and look for the
  first error.

## Not included yet

- **HTTPS / a domain name.** The site runs on plain `http://<IP>`. Browsers will
  show "Not secure". Adding a domain and a free Let's Encrypt certificate is a
  later step.
