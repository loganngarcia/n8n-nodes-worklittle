import type { INodeProperties } from 'n8n-workflow';
import { returnAllAndLimit } from './shared';

const show = { resource: ['job'] };

export const jobOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show },
		options: [
			{
				name: 'Get',
				value: 'get',
				action: 'Get a job',
				description: 'Get one open job with its full description',
				routing: {
					request: { method: 'GET', url: '=/jobs/{{ toPathSegment($parameter.jobId) }}' },
				},
			},
			{
				name: 'Get Market Stats',
				value: 'getStats',
				action: 'Get job market stats',
				description: 'Get counts and top employers across open jobs',
				routing: { request: { method: 'GET', url: '/jobs/stats' } },
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search jobs',
				description: 'Search open jobs by keywords, title, company and workplace',
				routing: {
					request: { method: 'GET', url: '/jobs' },
					operations: {
						pagination: {
							type: 'generic',
							properties: {
								continue: '={{ !!$response.body?.meta?.next_cursor }}',
								request: { qs: { cursor: '={{ $response.body?.meta?.next_cursor }}' } },
							},
						},
					},
					output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
				},
			},
		],
		default: 'search',
	},
];

export const jobFields: INodeProperties[] = [
	{
		displayName: 'Job ID',
		name: 'jobId',
		type: 'string',
		required: true,
		default: '',
		description: 'The ID of the job, as returned by Search',
		displayOptions: { show: { ...show, operation: ['get'] } },
	},
	{
		displayName: 'Keywords',
		name: 'q',
		type: 'string',
		default: '',
		placeholder: 'e.g. registered nurse',
		description: 'Words to search for in titles, companies and descriptions',
		displayOptions: { show: { ...show, operation: ['search'] } },
		routing: { send: { type: 'query', property: 'q', value: '={{ $value || undefined }}' } },
	},
	...returnAllAndLimit('job', 'search'),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { ...show, operation: ['search'] } },
		options: [
			{
				displayName: 'Company',
				name: 'company',
				type: 'string',
				default: '',
				placeholder: 'e.g. google,meta',
				description:
					'Company slugs separated by commas. Put a minus sign before a slug to leave it out.',
				routing: { send: { type: 'query', property: 'company' } },
			},
			{
				displayName: 'Remote Only',
				name: 'remote',
				type: 'boolean',
				default: true,
				description: 'Whether to return remote jobs only',
				routing: { send: { type: 'query', property: 'remote' } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'newest',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Oldest', value: 'oldest' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Salary', value: 'salary' },
				],
				routing: { send: { type: 'query', property: 'sort' } },
			},
			{
				displayName: 'Title',
				name: 'title',
				type: 'string',
				default: '',
				description: 'Words that must appear in the job title',
				routing: { send: { type: 'query', property: 'title' } },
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
				routing: { send: { type: 'query', property: 'workplace_type' } },
			},
		],
	},
];
