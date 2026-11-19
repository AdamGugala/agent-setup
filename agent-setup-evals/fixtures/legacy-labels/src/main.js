import { formatLabel } from './labels.js';

const [name = 'Sample', prefix = ''] = process.argv.slice(2);
console.log(formatLabel(name, prefix));
