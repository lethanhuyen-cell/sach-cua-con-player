import { Hono } from 'hono';
import { isAdminAuthenticated } from '../lib/auth';
import { getEpisodeWithContext, getPublishedLibrary } from '../lib/repository';

export const libraryRoutes = new Hono();

libraryRoutes.get('/library', async (c) => {
  const books = await getPublishedLibrary();
  return c.json({ books });
});

libraryRoutes.get('/episodes/:id', async (c) => {
  const id = c.req.param('id');
  const wantsPreview = c.req.query('preview') === '1';
  const allowUnpublished = wantsPreview && (await isAdminAuthenticated(c));

  const ctx = await getEpisodeWithContext(id, allowUnpublished);
  if (!ctx) {
    return c.json({ error: 'Không tìm thấy tập truyện.' }, 404);
  }

  const isPreview =
    ctx.episode.status !== 'published' || ctx.book.status !== 'published';

  return c.json({
    book: ctx.book,
    episode: ctx.episode,
    prevEpisode: ctx.prevEpisode,
    nextEpisode: ctx.nextEpisode,
    isPreview
  });
});
