import type { INodeProperties } from 'n8n-workflow';

const show = { resource: ['jobListing'] };

export const jobListingOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show },
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create a job listing',
				description: 'Post a job on your Worklittle careers page',
				routing: { request: { method: 'POST', url: '/business/jobs' } },
			},
		],
		default: 'create',
	},
];

export const jobListingFields: INodeProperties[] = [
	{
		displayName: 'Title',
		name: 'title',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { ...show, operation: ['create'] } },
		routing: { send: { type: 'body', property: 'title' } },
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
				displayName: 'City',
				name: 'location_city',
				type: 'string',
				default: '',
				routing: { send: { type: 'body', property: 'location_city' } },
			},
			{
				displayName: 'Country',
				name: 'location_country',
				type: 'string',
				default: '',
				routing: { send: { type: 'body', property: 'location_country' } },
			},
			{
				displayName: 'Department',
				name: 'department',
				type: 'string',
				default: '',
				routing: { send: { type: 'body', property: 'department' } },
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				typeOptions: { rows: 6 },
				default: '',
				routing: { send: { type: 'body', property: 'description' } },
			},
			{
				displayName: 'Employment Type',
				name: 'employment_type',
				type: 'options',
				default: 'full_time',
				options: [
					{ name: 'Contract', value: 'contract' },
					{ name: 'Full Time', value: 'full_time' },
					{ name: 'Internship', value: 'internship' },
					{ name: 'Part Time', value: 'part_time' },
					{ name: 'Temporary', value: 'temporary' },
					{ name: 'Volunteer', value: 'volunteer' },
				],
				routing: { send: { type: 'body', property: 'employment_type' } },
			},
			{
				displayName: 'Keep Internal',
				name: 'keepInternal',
				type: 'boolean',
				default: false,
				description: 'Whether to save the job without publishing it',
				routing: {
					send: { type: 'body', property: 'open_to_candidates', value: '={{ !$value }}' },
				},
			},
			{
				displayName: 'Salary Currency',
				name: 'salary_currency',
				type: 'string',
				default: 'USD',
				routing: { send: { type: 'body', property: 'salary_currency' } },
			},
			{
				displayName: 'Salary Max',
				name: 'salary_max',
				type: 'number',
				default: 0,
				routing: { send: { type: 'body', property: 'salary_max' } },
			},
			{
				displayName: 'Salary Min',
				name: 'salary_min',
				type: 'number',
				default: 0,
				routing: { send: { type: 'body', property: 'salary_min' } },
			},
			{
				displayName: 'Salary Period',
				name: 'salary_period',
				type: 'options',
				default: 'year',
				options: [
					{ name: 'Hour', value: 'hour' },
					{ name: 'Month', value: 'month' },
					{ name: 'Year', value: 'year' },
				],
				routing: { send: { type: 'body', property: 'salary_period' } },
			},
			{
				displayName: 'State',
				name: 'location_state',
				type: 'string',
				default: '',
				routing: { send: { type: 'body', property: 'location_state' } },
			},
			{
				displayName: 'Workplace Type',
				name: 'workplace_type',
				type: 'options',
				default: 'on_site',
				options: [
					{ name: 'Hybrid', value: 'hybrid' },
					{ name: 'On Site', value: 'on_site' },
					{ name: 'Remote', value: 'remote' },
				],
				routing: { send: { type: 'body', property: 'workplace_type' } },
			},
		],
	},
];
