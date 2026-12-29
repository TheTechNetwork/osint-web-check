import { XMLParser, XMLValidator } from 'fast-xml-parser';

// Parse XML into plain objects, with attributes under $ and text beside them under _
// - explicitArray: put every child in an array, rather than just the repeated ones
// - lenient: put up with badly-formed XML, and lowercase the tag names
export const parseXml = (xml, { explicitArray = true, lenient = false } = {}) => {
  const text = String(xml);
  if (!lenient) {
    const valid = XMLValidator.validate(text);
    if (valid !== true) throw new Error(`Invalid XML: ${valid.err.msg} (line ${valid.err.line})`);
  }
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    attributesGroupName: '$',
    textNodeName: '_',
    ignoreDeclaration: true,
    ignorePiTags: true,
    parseTagValue: false,
    parseAttributeValue: false,
    trimValues: false,
    htmlEntities: true,
    // Drop the whitespace between elements
    tagValueProcessor: (_name, value) => (value.trim() ? value : ''),
    isArray: (_name, path, _isLeaf, isAttribute) =>
      explicitArray && !isAttribute && path.includes('.'),
    ...(lenient && { transformTagName: (name) => name.toLowerCase() }),
  });
  return parser.parse(text);
};
