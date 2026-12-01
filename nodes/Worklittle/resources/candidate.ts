import type { INodeProperties } from 'n8n-workflow';
import { returnAllAndLimit } from './shared';

const show = { resource: ['candidate'] };

export const candidateOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show },
		options: [
			{
				name: 'Add Note',
				value: 'addNote',
				action: 'Add a note to a candidate',
				description: 'Add a note to a candidate in your Worklittle Business pipeline',
				routing: {
					request: {
						method: 'POST',
						url: '=/business/candidates/{{ toPathSegment($parameter.candidateId) }}/notes',
					},
				},
			},
			{
				name: 'Create',
				value: 'create',
				action: 'Create a candidate',
				description: 'Add a person to one of your jobs',
				routing: { request: { method: 'POST', url: '/business/candidates' } },
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many candidates',
				description: 'List candidates in your organization',
				routing: {
					request: { method: 'GET', url: '/business/candidates' },
					operations: {
						pagination: {
							type: 'generic',
							properties: {
								continue: '={{ !!$response.body?.meta?.next_cursor }}',
								request: { qs: { cursor: '={{ $response.body?.meta?.next_cursor }}' } },
							},
						},
					},
					output: {
						postReceive: [{ type: 'rootProperty', properties: { property: 'candidates' } }],
					},
				},
			},
		],
		default: 'create',
	},
];

export const candidateFields: INodeProperties[] = [
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { ...show, operation: ['create'] } },
		routing: { send: { type: 'body', property: 'name' } },
	},
	{
		displayName: 'Job Listing ID',
		name: 'jobId',
		type: 'string',
		required: true,
		default: '',
		description: 'The ID of the job listing to add them to',
		displayOptions: { show: { ...show, operation: ['create'] } },
		routing: { send: { type: 'body', property: 'job_id' } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { ...show, operation: ['create'] } },
		options: [
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				placeholder: 'name@email.com',
				default: '',
				routing: { send: { type: 'body', property: 'email' } },
			},
			{
				displayName: 'Phone',
				name: 'phone',
				type: 'string',
				default: '',
				routing: { send: { type: 'body', property: 'phone' } },
			},
		],
	},
	{
		displayName: 'Candidate ID',
		name: 'candidateId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { ...show, operation: ['addNote'] } },
	},
	{
		displayName: 'Note',
		name: 'note',
		type: 'string',
		typeOptions: { rows: 4 },
		required: true,
		default: '',
		description: 'Up to 2,000 characters',
		displayOptions: { show: { ...show, operation: ['addNote'] } },
		routing: { send: { type: 'body', property: 'note' } },
	},
	...returnAllAndLimit('candidate', 'getAll'),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { ...show, operation: ['getAll'] } },
		options: [
			{
				displayName: 'Job Listing ID',
				name: 'job_id',
				type: 'string',
				default: '',
				description: 'Only people on this job listing',
				routing: { send: { type: 'query', property: 'job_id' } },
			},
			{
				displayName: 'Search',
				name: 'q',
				type: 'string',
				default: '',
				description: 'Search names, titles, skills and more',
				routing: { send: { type: 'query', property: 'q' } },
			},
			{
				displayName: 'Stage Key',
				name: 'stage_key',
				type: 'string',
				default: '',
				placeholder: 'e.g. interview',
				description: 'Only people in this stage',
				routing: { send: { type: 'query', property: 'stage_key' } },
			},
		],
	},
];
