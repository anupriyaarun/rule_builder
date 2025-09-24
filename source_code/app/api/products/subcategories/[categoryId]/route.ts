import { NextResponse } from 'next/server';

export async function GET(
    request: Request,
    { params }: { params: { categoryId: string } }
) {
    const { categoryId } = params;

    // Mock data - replace with database query
    const subcategoriesMap: Record<string, any> = {
        "100002": {
            status: "success",
            categoryDetails: {
                categoryId: "100002",
                categoryName: "Network",
                SubCategories: [
                    {
                        subCategoryId: "VPDC",
                        subCategoryName: "VPDC",
                        childCategories: [
                            {
                                childCategoryId: "STANDARDFIREWALL",
                                childCategoryName: "Shared Firewall"
                            },
                            {
                                childCategoryId: "NFVFIREWALL",
                                childCategoryName: "Dedicated Firewall"
                            }
                        ]
                    },
                    {
                        subCategoryId: "BANDWIDTH",
                        subCategoryName: "INTERNET",
                        childCategories: []
                    }
                ]
            }
        },
        "100004": {
            status: "success",
            categoryDetails: {
                categoryId: "100004",
                categoryName: "Compute",
                SubCategories: [
                    {
                        subCategoryId: "VPI",
                        subCategoryName: "Virtual Private Instance",
                        childCategories: []
                    },
                    {
                        subCategoryId: "VPE",
                        subCategoryName: "Virtual Private Environment",
                        childCategories: []
                    },
                    {
                        subCategoryId: "MDS",
                        subCategoryName: "Managed Dedicated Server",
                        childCategories: []
                    }
                ]
            }
        },
        "100008": {
            status: "success",
            categoryDetails: {
                categoryId: "100008",
                categoryName: "Storage",
                SubCategories: [
                    {
                        subCategoryId: "NAS-STORAGE",
                        subCategoryName: "NAS Storage",
                        childCategories: []
                    },
                    {
                        subCategoryId: "SAN-STORAGE",
                        subCategoryName: "SAN Storage",
                        childCategories: []
                    }
                ]
            }
        }
    };

    const data = subcategoriesMap[categoryId] || {
        status: "success",
        categoryDetails: { SubCategories: [] }
    };

    return NextResponse.json(data);
}