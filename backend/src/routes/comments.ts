import { Router, Response } from 'express';
import { Comment } from '../models/Comment';
import { Activity } from '../models/Activity';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';

const router = Router({ mergeParams: true });

router.get('/', async (req: AuthRequest, res: Response) => {
  const comments = await Comment.find({ activity: req.params.id })
    .sort({ createdAt: 1 })
    .populate('author', 'name')
    .lean();
  res.json(comments);
});

router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    res.status(400).json({ message: 'text is required' });
    return;
  }

  const exists = await Activity.exists({ _id: req.params.id });
  if (!exists) {
    res.status(404).json({ message: 'Activity not found' });
    return;
  }

  const comment = await Comment.create({ activity: req.params.id, author: req.userId, text: text.trim() });
  await comment.populate('author', 'name');

  res.status(201).json(comment);
});

export default router;
