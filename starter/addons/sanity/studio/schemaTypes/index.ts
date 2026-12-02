import { defineField, defineType } from 'sanity';

const common = [
  defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
  defineField({ name: 'slug', type: 'slug', options: { source: 'title' }, validation: (r) => r.required() }),
  defineField({ name: 'description', type: 'text', rows: 3, description: 'Shown in search results and the blog list.' }),
  defineField({ name: 'body', type: 'array', of: [{ type: 'block' }] }),
];

export const page = defineType({ name: 'page', title: 'Page', type: 'document', fields: common });
export const post = defineType({
  name: 'post', title: 'Post', type: 'document',
  fields: [...common, defineField({ name: 'publishedAt', type: 'datetime' })],
});

export const schemaTypes = [page, post];
