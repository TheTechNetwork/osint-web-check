import { parse } from 'parse5';
import { adapter } from 'parse5-htmlparser2-tree-adapter';
import { selectAll } from 'css-select';
import { textContent } from 'domutils';

// Wrap a list of nodes in the few lookups our checks need
const wrap = (nodes) => ({
  length: nodes.length,
  first: () => wrap(nodes.slice(0, 1)),
  each: (visit) => nodes.forEach((node, i) => visit(i, node)),
  map: (visit) => {
    const values = nodes.map((node, i) => visit(i, node)).filter((v) => v != null);
    return { get: () => values };
  },
  attr: (name) => nodes[0]?.attribs?.[name],
  text: () => textContent(nodes),
});

// Parse HTML like a browser would (no scripts run, and noscript content is ignored), and return a $ function,
// which finds elements by CSS selector, or wraps an element that was already found
export const load = (html) => {
  const document = parse(String(html), { treeAdapter: adapter, scriptingEnabled: true });
  return (target) => wrap(typeof target === 'string' ? selectAll(target, document) : [target]);
};
