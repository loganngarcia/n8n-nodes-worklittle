import type { INodeProperties } from 'n8n-workflow';

const show = { resource: ['jobApplication'] };

export const jobApplicationOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show },
		options: [
			{
				name: 'Apply',
				value: 'apply',
				action: 'Apply to a job',
				description:
					'Start an application. Worklittle fills out and submits the employer form for the person on the key.',
				routing: { request: { method: 'POST', url: '/v1/apply' } },
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get an application',
				description: 'Get the status of an application you started',
				routing: {
					request: {
						method: 'GET',
						url: '=/v1/apply/{{ toPathSegment($parameter.applicationId) }}',
					},
				},
			},
		],
		default: 'apply',
	},
];

export const jobApplicationFields: INodeProperties[] = [
	{
		displayName: 'Apply By',
		name: 'applyBy',
		type: 'options',
		default: 'jobId',
		options: [
			{ name: 'Job ID', value: 'jobId' },
			{ name: 'Job Link', value: 'url' },
		],
		displayOptions: { show: { ...show, operation: ['apply'] } },
	},
	{
		displayName: 'Job ID',
		name: 'jobId',
		type: 'string',
		required: true,
		default: '',
		description: 'The ID of the job, as returned by Job Search',
		displayOptions: { show: { ...show, operation: ['apply'], applyBy: ['jobId'] } },
		routing: { send: { type: 'body', property: 'job_id' } },
	},
	{
		displayName: 'Job Link',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. https://boards.greenhouse.io/acme/jobs/123',
		description: 'A link to the job posting',
		displayOptions: { show: { ...show, operation: ['apply'], applyBy: ['url'] } },
		routing: { send: { type: 'body', property: 'url' } },
	},
	{
		displayName: 'Test Run',
		name: 'test',
		type: 'boolean',
		default: false,
		description:
			'Whether to run a free practice application. Nothing is sent to an employer and no personal info is needed.',
		displayOptions: { show: { ...show, operation: ['apply'] } },
		routing: { send: { type: 'body', property: 'test', value: '={{ $value || undefined }}' } },
	},
	{
		displayName: 'Application ID',
		name: 'applicationId',
		type: 'string',
		required: true,
		default: '',
		description: 'The session ID returned when the application started',
		displayOptions: { show: { ...show, operation: ['get'] } },
	},
];
