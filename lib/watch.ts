/* Browsers to keep an eye on (Google Analytics browser IDs from the _ga cookie).
   While the site is live, only these browsers are logged, until WATCH_UNTIL. */
export const WATCH:Record<string,string>={'579376931.1796722657':'Charlie (Newcastle Mac)'};
export const WATCH_UNTIL='2027-01-01T00:00:00Z';
export const watchedId=(cookie:string)=>{const m=cookie.match(/(?:^|;\s*)_ga=GA\d\.\d\.(\d+\.\d+)/);return m&&WATCH[m[1]]?m[1]:null;};
