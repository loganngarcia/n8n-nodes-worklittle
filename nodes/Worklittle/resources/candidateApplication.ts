import type { INodeProperties } from 'n8n-workflow';
import { returnAllAndLimit } from './shared';

const show = { resource: ['candidateApplication'] };

export const candidateApplicationOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show },
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many candidate applications',
				description: 'List applications to your job listings',
				routing: {
					request: { method: 'GET', url: '/business/applications' },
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
						postReceive: [{ type: 'rootProperty', properties: { property: 'applications' } }],
					},
				},
			},
			{
				name: 'Move Stage',
				value: 'moveStage',
				action: 'Move a candidate application to a stage',
				description: 'Move an application to another hiring stage',
				routing: {
					request: {
						method: 'PATCH',
						url: '=/business/applications/{{ toPathSegment($parameter.applicationId) }}',
					},
				},
			},
		],
		default: 'getAll',
	},
];

export const candidateApplicationFields: INodeProperties[] = [
	...returnAllAndLimit('candidateApplication', 'getAll'),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { ...show, operation: ['getAll'] } },
		options: [
			{
				displayName: 'Candidate ID',
				name: 'candidate_id',
				type: 'string',
				default: '',
				routing: { send: { type: 'query', property: 'candidate_id' } },
			},
			{
				displayName: 'Job Listing ID',
				name: 'job_id',
				type: 'string',
				default: '',
				routing: { send: { type: 'query', property: 'job_id' } },
			},
			{
				displayName: 'Stage Key',
				name: 'stage_key',
				type: 'string',
				default: '',
				placeholder: 'e.g. interview',
				routing: { send: { type: 'query', property: 'stage_key' } },
			},
		],
	},
	{
		displayName: 'Application ID',
		name: 'applicationId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { ...show, operation: ['moveStage'] } },
	},
	{
		displayName: 'Stage Key',
		name: 'stageKey',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. interview',
		description: 'The stage to move it to. Find stage keys in Settings under Stages.',
		displayOptions: { show: { ...show, operation: ['moveStage'] } },
		routing: { send: { type: 'body', property: 'stage_key' } },
	},
	{
		displayName: 'Send Stage Email',
		name: 'sendEmail',
		type: 'boolean',
		default: false,
		description: 'Whether to send the email set up for that stage',
		displayOptions: { show: { ...show, operation: ['moveStage'] } },
		routing: { send: { type: 'body', property: 'send_email' } },
	},
];
