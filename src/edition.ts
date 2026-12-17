// Two launch editions of the same site, one per preview branch:
//   'a' (kon-launch-a): the stone stays in the first screen, no closing scene.
//   'b' (kon-launch-b): the stone travels down the page, breaks apart near the footer and comes
//        back together as the visitor scrolls, with its cracks and scratches kept.
// ?ed=a / ?ed=b overrides it for QA.
type Edition = 'a' | 'b'
const BUILT: Edition = 'b'
const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('ed') : null
export const EDITION: Edition = q === 'a' || q === 'b' ? q : BUILT
