/** Every build that is not the production one uses fictitious items (ADR 0007). */
export const usesFictitiousItems = import.meta.env.MODE !== 'production';
