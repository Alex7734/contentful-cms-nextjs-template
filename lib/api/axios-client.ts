import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";

interface GraphQLError {
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: Array<string | number>;
}

interface GraphQLResponse<T = unknown> {
    data?: T;
    errors?: GraphQLError[];
}

interface GraphQLRequest {
    query: string;
}

interface AxiosRequestConfigWithPreview extends InternalAxiosRequestConfig {
    _preview?: boolean;
}

const spaceId = process.env.CONTENTFUL_SPACE_ID || "";

export const contentfulClient = axios.create({
    baseURL: `https://graphql.contentful.com/content/v1/spaces/${spaceId}`,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 30000,
});

contentfulClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const configWithPreview = config as AxiosRequestConfigWithPreview;
        const requestData = config.data as GraphQLRequest | undefined;
        const queryString = requestData?.query || "";
        const previewFromConfig = configWithPreview._preview;
        const previewInQuery = queryString.includes("preview: true");
        const preview = previewFromConfig === true || previewInQuery;

        const token = preview
            ? process.env.CONTENTFUL_PREVIEW_ACCESS_TOKEN
            : process.env.CONTENTFUL_ACCESS_TOKEN;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        if (process.env.NODE_ENV === "development") {
            const queryMatch = queryString.match(/(\w+Collection|query)/);
            const operation = queryMatch ? queryMatch[1] : "GraphQL";
            console.log(`[Contentful API] ${operation} (preview: ${preview})`);
        }

        return config;
    },
    (error: AxiosError) => Promise.reject(error)
);

contentfulClient.interceptors.response.use(
    (response: AxiosResponse<GraphQLResponse>) => {
        if (response.data?.errors) {
            const errorMessages = response.data.errors.map((e: GraphQLError) => e.message).join(", ");
            if (process.env.NODE_ENV === "development") {
                console.error(`[Contentful API] Error: ${errorMessages}`);
            }
            throw new Error(`GraphQL Error: ${errorMessages}`);
        }
        if (process.env.NODE_ENV === "development" && response.data?.data) {
            const collectionName = Object.keys(response.data.data)[0];
            const itemCount = (response.data.data as Record<string, { items?: unknown[] }>)[collectionName]?.items?.length || 0;
            console.log(`[Contentful API] ✓ Fetched ${itemCount} item(s)`);
        }
        return response;
    },
    (error: AxiosError<GraphQLResponse>) => {
        if (error.response?.data && 'errors' in error.response.data) {
            const graphqlErrors = error.response.data.errors || [];
            const errorMessages = graphqlErrors.map((e: GraphQLError) => e.message).join(", ");
            if (process.env.NODE_ENV === "development") {
                console.error(`[Contentful API] Error: ${errorMessages}`);
            }
            throw new Error(`GraphQL Error: ${errorMessages}`);
        }
        return Promise.reject(error);
    }
);

