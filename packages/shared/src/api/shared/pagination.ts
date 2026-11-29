type PageCounter<TPage> = (page: TPage) => number;

export const nextPageByCount =
  <TPage>(
    countItems: PageCounter<TPage>,
    countTotal: PageCounter<TPage>,
    { stopOnEmptyPage = false } = {},
  ) =>
  (lastPage: TPage, allPages: TPage[]): number | undefined => {
    if (stopOnEmptyPage && !countItems(lastPage)) return undefined;
    const loaded = allPages.reduce((sum, page) => sum + countItems(page), 0);
    return loaded < countTotal(lastPage) ? allPages.length : undefined;
  };
