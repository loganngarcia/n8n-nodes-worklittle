import {
	NodeApiError,
	NodeConnectionTypes,
	type IDataObject,
	type IHttpRequestOptions,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type IPollFunctions,
	type JsonObject,
} from 'n8n-workflow';

/** How each event reads its newest-first list from the API. */
const EVENTS: Record<string, { url: string; root: string; qs: IDataObject }> = {
	newJob: { url: '/jobs', root: 'data', qs: { sort: 'newest', limit: 50 } },
	newCandidate: {
		url: '/business/candidates',
		root: 'candidates',
		qs: { sort: 'newest', limit: 50 },
	},
	newApplication: { url: '/business/applications', root: 'applications', qs: { limit: 50 } },
};

/** Remember at most this many ids so static data stays small. */
const SEEN_CAP = 500;

export class WorklittleTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Worklittle Jobs Trigger',
		name: 'worklittleTrigger',
		icon: {
			light: 'file:../../icons/worklittle.svg',
			dark: 'file:../../icons/worklittle.dark.svg',
		},
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["event"]}}',
		description: 'Starts the workflow when Worklittle has a new job, candidate or application',
		defaults: { name: 'Worklittle Jobs Trigger' },
		polling: true,
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'worklittleApi', required: true }],
		properties: [
			{
				displayName: 'Event',
				name: 'event',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'New Application',
						value: 'newApplication',
						description: 'Someone applies to one of your Worklittle Business job listings',
					},
					{
						name: 'New Candidate',
						value: 'newCandidate',
						description: 'A candidate is added to your Worklittle Business organization',
					},
					{
						name: 'New Job',
						value: 'newJob',
						description: 'A new open job matches your search',
					},
				],
				default: 'newJob',
			},
			{
				displayName: 'Keywords',
				name: 'q',
				type: 'string',
				default: '',
				placeholder: 'e.g. registered nurse',
				displayOptions: { show: { event: ['newJob'] } },
			},
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { event: ['newJob'] } },
				options: [
					{
						displayName: 'Company',
						name: 'company',
						type: 'string',
						default: '',
						placeholder: 'e.g. google,meta',
						description: 'Company slugs separated by commas',
					},
					{
						displayName: 'Remote Only',
						name: 'remote',
						type: 'boolean',
						default: true,
						description: 'Whether to watch remote jobs only',
					},
					{
						displayName: 'Title',
						name: 'title',
						type: 'string',
						default: '',
						description: 'Words that must appear in the job title',
					},
					{
						displayName: 'Workplace Type',
						name: 'workplace_type',
						type: 'options',
						default: 'remote',
						options: [
							{ name: 'Hybrid', value: 'hybrid' },
							{ name: 'On Site', value: 'on_site' },
							{ name: 'Remote', value: 'remote' },
						],
					},
				],
			},
			{
				displayName: 'Job Listing ID',
				name: 'jobId',
				type: 'string',
				default: '',
				description: 'Only watch this job listing. Leave empty to watch all of them.',
				displayOptions: { show: { event: ['newCandidate', 'newApplication'] } },
			},
		],
	};

	async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
		const event = this.getNodeParameter('event') as string;
		const spec = EVENTS[event];
		const qs: IDataObject = { ...spec.qs };

		if (event === 'newJob') {
			const q = this.getNodeParameter('q', '') as string;
			if (q) qs.q = q;
			const filters = this.getNodeParameter('filters', {}) as IDataObject;
			for (const [key, value] of Object.entries(filters)) {
				if (value !== '' && value !== undefined) qs[key] = value;
			}
		} else {
			const jobId = this.getNodeParameter('jobId', '') as string;
			if (jobId) qs.job_id = jobId;
		}

		const options: IHttpRequestOptions = {
			method: 'GET',
			baseURL: 'https://api.worklittle.com',
			url: spec.url,
			qs,
			json: true,
		};

		let items: IDataObject[];
		try {
			const body = (await this.helpers.httpRequestWithAuthentication.call(
				this,
				'worklittleApi',
				options,
			)) as IDataObject;
			items = ((body?.[spec.root] as IDataObject[]) ?? []).filter((i) => i && i.id);
		} catch (error) {
			throw new NodeApiError(this.getNode(), error as JsonObject);
		}

		// Manual runs show the newest item so the user can map fields.
		if (this.getMode() === 'manual') {
			return items.length ? [this.helpers.returnJsonArray(items.slice(0, 1))] : null;
		}

		// Dedupe by id rather than timestamp: job posted_at can be older than our last poll.
		const staticData = this.getWorkflowStaticData('node') as { event?: string; seen?: string[] };
		const ids = items.map((i) => String(i.id));
		if (staticData.event !== event || !Array.isArray(staticData.seen)) {
			// First poll only records what exists, so turning the workflow on does not flood it.
			staticData.event = event;
			staticData.seen = ids.slice(0, SEEN_CAP);
			return null;
		}

		const seen = new Set(staticData.seen);
		const fresh = items.filter((i) => !seen.has(String(i.id)));
		staticData.seen = [...fresh.map((i) => String(i.id)), ...staticData.seen].slice(0, SEEN_CAP);

		return fresh.length ? [this.helpers.returnJsonArray(fresh.reverse())] : null;
	}
}
