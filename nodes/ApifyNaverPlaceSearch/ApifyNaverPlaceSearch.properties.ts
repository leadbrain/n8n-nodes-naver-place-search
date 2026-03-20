import { IExecuteFunctions, INodeProperties } from 'n8n-workflow';

// Helper functions for parameter extraction
function getFixedCollectionParam(
	context: IExecuteFunctions,
	paramName: string,
	itemIndex: number,
	optionName: string,
	transformType: 'passthrough' | 'mapValues',
): Record<string, any> {
	const param = context.getNodeParameter(paramName, itemIndex, {}) as { [key: string]: any[] };
	if (!param?.[optionName]?.length) return {};

	let result = param[optionName];
	if (transformType === 'mapValues') {
		result = result.map((item: any) => item.value);
	}
	return { [paramName]: result };
}

function getJsonParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	try {
		const rawValue = context.getNodeParameter(paramName, itemIndex);
		if (typeof rawValue === 'string' && rawValue.trim() === '') {
			return {};
		}
		return { [paramName]: typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue };
	} catch (error) {
		throw new Error(`Invalid JSON in parameter "${paramName}": ${(error as Error).message}`);
	}
}

// @ts-ignore
function _getOptionalParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	const value = context.getNodeParameter(paramName, itemIndex);
	return value !== undefined && value !== null && value !== '' ? { [paramName]: value } : {};
}

export function buildActorInput(
	context: IExecuteFunctions,
	itemIndex: number,
	defaultInput: Record<string, any>,
): Record<string, any> {
	return {
		...defaultInput,
		// Search Queries (queries)
		...getFixedCollectionParam(context, 'queries', itemIndex, 'values', 'mapValues'),
		// Max Results Per Query (maxResults)
		maxResults: context.getNodeParameter('maxResults', itemIndex),
		// Include Photo URLs (includePhotos)
		includePhotos: context.getNodeParameter('includePhotos', itemIndex),
		// Include Review Snippets (includeReviewSnippets)
		includeReviewSnippets: context.getNodeParameter('includeReviewSnippets', itemIndex),
		// Proxy Configuration (proxyConfiguration)
		...getJsonParam(context, 'proxyConfiguration', itemIndex),
	};
}

const authenticationProperties: INodeProperties[] = [
	{
		displayName: 'Authentication',
		name: 'authentication',
		type: 'options',
		options: [
			{
				name: 'API Key',
				value: 'apifyApi',
			},
			{
				name: 'OAuth2',
				value: 'apifyOAuth2Api',
			},
		],
		default: 'apifyApi',
		description: 'Choose which authentication method to use',
	},
];

export const actorProperties: INodeProperties[] = [
  {
    "displayName": "Search Queries",
    "name": "queries",
    "description": "List of search keywords. Example: '강남 맛집', '서울 카페', '홍대 미용실'. Each query will return up to maxResults places.",
    "required": true,
    "default": {},
    "type": "fixedCollection",
    "typeOptions": {
      "multipleValues": true
    },
    "options": [
      {
        "name": "values",
        "displayName": "Values",
        "values": [
          {
            "displayName": "Value",
            "name": "value",
            "type": "string",
            "default": ""
          }
        ]
      }
    ]
  },
  {
    "displayName": "Max Results Per Query",
    "name": "maxResults",
    "description": "Maximum number of places to extract per search query. SSR provides ~55 results per page. Use GraphQL pagination for more.",
    "required": false,
    "default": 55,
    "type": "number",
    "typeOptions": {
      "minValue": 1,
      "maxValue": 300
    }
  },
  {
    "displayName": "Include Photo URLs",
    "name": "includePhotos",
    "description": "Include multiple photo URLs per place (up to 5). Slightly increases data size.",
    "required": false,
    "default": true,
    "type": "boolean"
  },
  {
    "displayName": "Include Review Snippets",
    "name": "includeReviewSnippets",
    "description": "Include visitor review snippets shown in search results.",
    "required": false,
    "default": true,
    "type": "boolean"
  },
  {
    "displayName": "Proxy Configuration",
    "name": "proxyConfiguration",
    "description": "Apify Proxy configuration. Recommended for high-volume scraping.",
    "required": false,
    "default": {
      "useApifyProxy": true,
      "apifyProxyGroups": [
        "SHADER"
      ]
    },
    "type": "json"
  }
];

export const properties: INodeProperties[] = [...actorProperties, ...authenticationProperties];