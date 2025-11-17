const { createClient } = require("contentful-management");

const {
    CONTENTFUL_SPACE_ID,
    CONTENTFUL_MANAGEMENT_TOKEN,
} = process.env;

if (!CONTENTFUL_SPACE_ID || !CONTENTFUL_MANAGEMENT_TOKEN) {
    throw new Error(
        [
            "Parameters missing...",
            "Please run the setup command as follows:",
            "CONTENTFUL_SPACE_ID=xxx CONTENTFUL_MANAGEMENT_TOKEN=CFPAT-xxx npm run setup:contentful",
        ].join("\n")
    );
}

const client = createClient({
    accessToken: CONTENTFUL_MANAGEMENT_TOKEN,
});

async function setupContentModel() {
    try {
        const space = await client.getSpace(CONTENTFUL_SPACE_ID);
        const environment = await space.getEnvironment("master");

        console.log("Creating Author content type...");
        let authorContentType;
        try {
            authorContentType = await environment.getContentType("author");
            console.log("Author content type already exists");
        } catch (error) {
            authorContentType = await environment.createContentType({
                sys: {
                    id: "author",
                },
                name: "Author",
                displayField: "name",
                fields: [
                    {
                        id: "name",
                        name: "Name",
                        type: "Symbol",
                        required: true,
                    },
                    {
                        id: "picture",
                        name: "Picture",
                        type: "Link",
                        linkType: "Asset",
                        required: true,
                    },
                ],
            });
            authorContentType = await authorContentType.publish();
            console.log("Author content type created and published");
        }

        console.log("Creating Post content type...");
        let postContentType;
        try {
            postContentType = await environment.getContentType("post");
            console.log("Post content type already exists");
        } catch (error) {
            postContentType = await environment.createContentType({
                sys: {
                    id: "post",
                },
                name: "Post",
                displayField: "title",
                fields: [
                    {
                        id: "title",
                        name: "Title",
                        type: "Symbol",
                        required: true,
                    },
                    {
                        id: "slug",
                        name: "Slug",
                        type: "Symbol",
                        required: true,
                    },
                    {
                        id: "content",
                        name: "Content",
                        type: "RichText",
                        required: true,
                        validations: [
                            {
                                enabledMarks: ["bold", "italic", "underline", "code"],
                                message:
                                    "Only bold, italic, underline, and code marks are allowed",
                            },
                            {
                                enabledNodeTypes: [
                                    "heading-1",
                                    "heading-2",
                                    "heading-3",
                                    "heading-4",
                                    "heading-5",
                                    "heading-6",
                                    "ordered-list",
                                    "unordered-list",
                                    "hr",
                                    "blockquote",
                                    "embedded-entry-block",
                                    "embedded-asset-block",
                                    "hyperlink",
                                    "entry-hyperlink",
                                    "asset-hyperlink",
                                    "embedded-entry-inline",
                                ],
                                message:
                                    "Only heading 1-6, ordered list, unordered list, horizontal rule, quote, block entry, asset, link to Url, link to entry, link to asset, and inline entry nodes are allowed",
                            },
                        ],
                    },
                    {
                        id: "excerpt",
                        name: "Excerpt",
                        type: "Symbol",
                        required: true,
                    },
                    {
                        id: "coverImage",
                        name: "Cover Image",
                        type: "Link",
                        linkType: "Asset",
                        required: true,
                    },
                    {
                        id: "date",
                        name: "Date",
                        type: "Date",
                        required: true,
                    },
                    {
                        id: "author",
                        name: "Author",
                        type: "Link",
                        linkType: "Entry",
                        required: true,
                        validations: [
                            {
                                linkContentType: ["author"],
                            },
                        ],
                    },
                ],
            });
            postContentType = await postContentType.publish();
            console.log("Post content type created and published");
        }

        console.log("Content model setup complete!");
    } catch (error) {
        console.error("Error setting up content model:", error);
        throw error;
    }
}

setupContentModel()
    .then(() => {
        console.log("Setup complete!");
        process.exit(0);
    })
    .catch((error) => {
        console.error("Setup failed:", error.message);
        process.exit(1);
    });

