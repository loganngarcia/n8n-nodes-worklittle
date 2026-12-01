import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class WorklittleApi implements ICredentialType {
	name = 'worklittleApi';

	displayName = 'Worklittle Jobs API';

	icon: Icon = { light: 'file:../icons/worklittle.svg', dark: 'file:../icons/worklittle.dark.svg' };

	documentationUrl = 'https://docs.worklittle.com/jobs/get-started/api-keys';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'An API key that starts with sk-wl-api01. Create one at https://worklittle.com/business/api-keys.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.worklittle.com',
			url: '/account',
			method: 'GET',
		},
	};
}
