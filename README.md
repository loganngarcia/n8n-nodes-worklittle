# n8n-nodes-worklittle

Worklittle nodes for [n8n](https://n8n.io). Worklittle finds open jobs and applies to jobs for the user with AI. Worklittle Business teams can also run their hiring pipeline from a workflow.

This package adds two nodes.

- **Worklittle** searches jobs, starts applications and manages Worklittle Business candidates, job listings and applications.
- **Worklittle Trigger** starts a workflow when a new job matches your search, a new candidate is added, or someone applies to one of your job listings.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Trigger events](#trigger-events) · [Examples](#examples) · [Resources](#resources)

## Installation

Follow the [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n docs. In n8n, open **Settings**, choose **Community Nodes**, select **Install** and enter `n8n-nodes-worklittle`.

## Credentials

The nodes sign in with a Worklittle API key.

1. Sign in at [worklittle.com](https://worklittle.com).
2. Open [API keys](https://worklittle.com/business/api-keys) and create a key. It starts with `sk-wl-api01`.
3. In n8n, create a **Worklittle API** credential and paste the key.

n8n checks the key when you save the credential. Requests go to `https://api.worklittle.com` with the key in the `Authorization: Bearer` header. Choose the key permissions that match what your workflow does. Business operations need a key for a Worklittle Business organization. Read more in the [API keys guide](https://docs.worklittle.com/jobs/get-started/api-keys).

## Operations

### Job

- **Search** open jobs by keywords, title, company, remote and workplace type, sorted by newest, oldest, relevance or salary. Turn on **Return All** to page through every result.
- **Get** one job with its full description.
- **Get Market Stats** for counts by employment and workplace type plus the top hiring companies.

### Job Application

- **Apply** to a job for the user by job ID or job link. Worklittle fills out and submits the employer's form using the profile and resume of the person who owns the API key. Turn on **Test Run** to try it for free without sending anything to an employer.
- **Get** the status of an application you started.

### Candidate (Worklittle Business)

- **Create** a candidate on one of your job listings.
- **Add Note** to a candidate.
- **Get Many** candidates, with search, stage and job listing filters.

### Job Listing (Worklittle Business)

- **Create** a job listing on your careers page, with location, salary, employment type and workplace type.

### Candidate Application (Worklittle Business)

- **Get Many** applications to your job listings, filtered by job listing, candidate or stage.
- **Move Stage** to move an application to another hiring stage, with an option to send that stage's email.

The Worklittle node can also be used as a tool by the n8n AI Agent node.

## Trigger events

The Worklittle Trigger node checks Worklittle on the schedule you set.

- **New Job** fires for each new open job that matches your keywords and filters.
- **New Candidate** fires for each candidate added to your organization.
- **New Application** fires for each application to your job listings.

The first check after you turn a workflow on records what already exists, so old items do not flood the workflow. After that, each item fires once. Select **Fetch Test Event** to see the newest item while you build.

## Examples

**Send new remote nurse jobs to Slack.** Add a Worklittle Trigger with the **New Job** event, keywords `registered nurse` and **Remote Only** on. Connect a Slack node that posts the job `title`, `company.name` and `apply_url`.

**Apply to new matching jobs for the user.** Add a Worklittle Trigger with the **New Job** event. Connect a Worklittle node with resource **Job Application**, operation **Apply** and the Job ID set to `{{ $json.id }}`. Keep **Test Run** on until the workflow looks right.

**Add form leads as candidates.** Connect an n8n Form Trigger to a Worklittle node with resource **Candidate** and operation **Create**. Map the name and email fields and pick the job listing ID.

**Move strong applicants forward.** Add a Worklittle Trigger with the **New Application** event. Use an IF node on any field, then a Worklittle node with **Candidate Application**, **Move Stage** and the stage key `interview`.

## Compatibility

Built and tested with n8n 2.x and `@n8n/node-cli` 0.58.

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Worklittle API documentation](https://docs.worklittle.com)
- [Search jobs API](https://docs.worklittle.com/jobs/api/search-jobs)
- [Apply for jobs API](https://docs.worklittle.com/jobs/api/apply-for-jobs)
- [Candidates API](https://docs.worklittle.com/business/api/candidates)
- [Applications API](https://docs.worklittle.com/business/api/applications)
- [Job listings API](https://docs.worklittle.com/business/api/jobs)
