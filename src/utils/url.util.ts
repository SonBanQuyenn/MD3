interface QueryParams {
  [key: string]: string;
}

/**
 * Hàm phân tích Query String thành một Object key-value sử dụng URLSearchParams
 * @param queryString - Chuỗi query (ví dụ: "?page=1&&search=hi")
 * @returns Object chứa các tham số dưới dạng key-value
 */
const parseQuery = (queryString: string): QueryParams => {
  const params = new URLSearchParams(queryString);
  const result: QueryParams = {};

  params.forEach((value, key) => {
    result[key] = value;
  });

  return result;
};


export const UrlUtil = {
    parseQuery
}