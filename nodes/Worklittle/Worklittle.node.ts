import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { candidateFields, candidateOperations } from './resources/candidate';
import { jobFields, jobOperations } from './resources/job';
import { jobListingFields, jobListingOperations } from './resources/jobListing';

export class Worklittle implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Worklittle Jobs',
		name: 'worklittle',
		icon: {
			light: 'file:../../icons/worklittle.svg',
			dark: 'file:../../icons/worklittle.dark.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Search jobs, apply to jobs for the user, and manage Worklittle Business hiring',
		defaults: { name: 'Worklittle Jobs' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'worklittleApi', required: true }],
		requestDefaults: {
			baseURL: 'https://api.worklittle.com',
			headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Candidate', value: 'candidate' },
					{ name: 'Job', value: 'job' },
					{ name: 'Job Listing', value: 'jobListing' },
				],
				default: 'job',
			},
			...jobOperations,
			...jobFields,
			...candidateOperations,
			...candidateFields,
			...jobListingOperations,
			...jobListingFields,
		],
	};
}
