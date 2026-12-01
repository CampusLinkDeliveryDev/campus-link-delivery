// puts menu items uner their category in the categorys sort order

export function groupByCategory(items){
    const sorted = [...items].sort((a, b) => a.categorySortOrder - b.categorySortOrder)
    const groups = new Map()
    
    for (const item of sorted){
        if (!groups.has(item.categoryName))
            groups.set(item.categoryName, [])
        groups.get(item.categoryName).push(item)
    }

    return [...groups.entries()].map(([name, items]) => ({name, items}))
}