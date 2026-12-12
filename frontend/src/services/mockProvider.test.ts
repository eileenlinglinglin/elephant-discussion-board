import { beforeEach, describe, expect, it } from 'vitest';
import { MockDiscussionProvider } from './mockProvider';

describe('MockDiscussionProvider', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('blocks unauthenticated users from creating posts, replying, or liking', async () => {
    const provider = new MockDiscussionProvider();
    const posts = await provider.listPosts();
    expect(posts.length).toBeGreaterThan(0);

    await expect(
      provider.createPost({
        trackTag: 'k3_empathy',
        title: '未登入測試',
        content: '內容',
        sourceRef: null,
      }),
    ).rejects.toThrow('請先登入');

    await expect(provider.addReply(posts[0].id, '未登入回覆')).rejects.toThrow(
      '請先登入',
    );

    await expect(provider.toggleLike(posts[0].id)).rejects.toThrow('請先登入');
  });

  it('allows authenticated student to create post, reply, and toggle like', async () => {
    const provider = new MockDiscussionProvider();
    const student = await provider.signIn({
      email: 'student@demo.edu',
      password: 'password123',
    });
    expect(student.role).toBe('student');

    const created = await provider.createPost({
      trackTag: 'hs_debate',
      title: '生態旅遊的轉型',
      content: '支持不騎乘大象的觀察行程。',
      sourceRef: '06_WorldAnimalProtection',
    });
    expect(created.title).toBe('生態旅遊的轉型');

    await provider.addReply(created.id, '我也認同這個觀點！');
    await provider.toggleLike(created.id);

    const posts = await provider.listPosts();
    const found = posts.find((p) => p.id === created.id);
    expect(found).toBeDefined();
    expect(found?.replies).toHaveLength(1);
    expect(found?.likesCount).toBe(1);
    expect(found?.likedByMe).toBe(true);

    // 學生不可置頂貼文
    await expect(provider.togglePin(created.id)).rejects.toThrow('只有教師帳號');
  });

  it('allows teacher to pin and delete any post or reply', async () => {
    const provider = new MockDiscussionProvider();
    const teacher = await provider.signIn({
      email: 'teacher@demo.edu',
      password: 'password123',
    });
    expect(teacher.role).toBe('teacher');

    const initialPosts = await provider.listPosts();
    const studentPost = initialPosts.find((p) => p.authorId === 'student-1');
    expect(studentPost).toBeDefined();

    await provider.togglePin(studentPost!.id);
    const afterPin = await provider.listPosts();
    expect(afterPin.find((p) => p.id === studentPost!.id)?.isPinned).toBe(true);

    await provider.deletePost(studentPost!.id);
    const afterDelete = await provider.listPosts();
    expect(afterDelete.find((p) => p.id === studentPost!.id)).toBeUndefined();
  });
});
