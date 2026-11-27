import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiSearch, FiMoreHorizontal } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import emailjs from '@emailjs/browser';
import { supabase } from '../services/supabase';
import '../Scss/BlogDetails.scss';

const parseArrayField = (val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string' && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

const BlogDetails = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const isAz = i18n.language?.toLowerCase().startsWith('az');

  const [posts, setPosts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [sidebarSearch, setSidebarSearch] = useState('');
  const [comment, setComment] = useState({ name: '', email: '', message: '' });
  const [comments, setComments] = useState([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      const [{ data: postsData, error: postsErr }, { data: catsData, error: catsErr }] =
        await Promise.all([
          supabase.from('blog_posts').select('*').order('id', { ascending: true }),
          supabase.from('categories').select('*').order('id', { ascending: true }),
        ]);

      if (postsErr) {
        console.error('Error loading blog_posts:', postsErr);
      } else if (postsData) {
        const mapped = postsData.map((p) => {
          const paragraphsEn = parseArrayField(p.paragraphs_en);
          const paragraphsAz = parseArrayField(p.paragraphs_az);
          const tagsEn = parseArrayField(p.tags_en);
          const tagsAz = parseArrayField(p.tags_az);

          return {
            id: p.id,
            title: isAz ? p.title_az || p.title_en : p.title_en,
            category: isAz ? p.category_az || p.category_en : p.category_en,
            author: p.author || 'Tung Hoang',
            date: isAz ? p.date_az || p.date_en : p.date_en,
            image: p.image,
            excerpt: isAz ? p.excerpt_az || p.excerpt_en : p.excerpt_en,
            paragraphs: isAz ? paragraphsAz.length ? paragraphsAz : paragraphsEn : paragraphsEn,
            tags: isAz ? (tagsAz.length ? tagsAz : tagsEn) : tagsEn,
          };
        });
        setPosts(mapped);
      }

      if (catsErr) {
        console.error('Error loading categories:', catsErr);
      } else if (catsData) {
        setDbCategories(catsData);
      }

      setLoading(false);
    };

    loadDetails();
  }, [isAz]);

  if (loading) {
    return (
      <div className="blog-details-page">
        <p style={{ padding: '40px', textAlign: 'center' }}>
          {t('common.loading', 'Loading...')}
        </p>
      </div>
    );
  }

  if (!posts.length) {
    return (
      <div className="blog-details-page">
        <p style={{ padding: '40px', textAlign: 'center' }}>
          {t('blog.emptyState', 'No posts found.')}
        </p>
      </div>
    );
  }

  const currentPost = posts.find((item) => String(item.id) === String(id)) || posts[0];
  const currentIndex = posts.findIndex((item) => item.id === currentPost.id);
  const previousPost = posts[(currentIndex + 1) % posts.length];

  const searchQuery = sidebarSearch.trim().toLowerCase();
  const searchedPosts = searchQuery
    ? posts.filter(
        (item) =>
          (item.title || '').toLowerCase().includes(searchQuery) ||
          (item.excerpt || '').toLowerCase().includes(searchQuery) ||
          (item.category || '').toLowerCase().includes(searchQuery)
      ): posts;

  const sidebarCategories =
    dbCategories.length > 0
      ? dbCategories.map((c) => (isAz ? c.title_az || c.title_en : c.title_en))
      : [
          t('blog.cat.bridal', 'Bridal Jewelry'),
          t('blog.cat.diamonds', 'Diamonds'),
          t('blog.cat.earrings', 'Earrings'),
          t('blog.cat.pearls', 'Pearls'),
          t('blog.cat.storage', 'Storage Tips'),
          t('blog.cat.uncategorized', 'Uncategorized'),
        ];

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!comment.name.trim() || !comment.email.trim() || !comment.message.trim()) return;

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    setSending(true);
    try {
      if (serviceId && templateId && publicKey) {
        await emailjs.send(
          serviceId,
          templateId,
          {
            from_name: comment.name,
            from_email: comment.email,
            message: comment.message,
            post_title: currentPost.title,
          },
          publicKey
        );
      }
      setComments((prev) => [...prev, comment]);
      setComment({ name: '', email: '', message: '' });
      alert('Comment sent');
    } catch (err) {
      console.error('EmailJS error:', err);
      alert('Error sending comment');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="blog-details-page">
      <div className="details-top-hero">
        <img src={currentPost.image} alt={currentPost.title} />
      </div>

      <div className="details-header">
        <span className="cat-box">{currentPost.category}</span>
        <h1>{currentPost.title}</h1>
        <p className="byline">
          {t('blogDetails.by', 'By')} <strong>{currentPost.author}</strong>{' '}
          {t('blogDetails.on', 'on')} {currentPost.date}
        </p>
      </div>

      <div className="details-body-layout">
        <aside className="details-sidebar">
          <div className="widget">
            <h4>{t('blog.searchTitle', 'Search')}</h4>
            <div className="search-input">
              <input
                type="text"
                placeholder={t('blog.searchPlaceholder', 'Search...')}
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
              />
              <FiSearch />
            </div>
          </div>

          <div className="widget">
            <h4>{t('blog.categoriesTitle', 'Categories')}</h4>
            <ul>
              {sidebarCategories.map((cat) => (
                <li key={cat}>
                  <Link to="/blog">{cat}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="widget">
            <h4>{t('blog.relatedTitle', 'Related Articles')}</h4>
            <div className="related-items">
              {searchedPosts.map((item) => (
                <Link to={`/blogdetails/${item.id}`} className="related-item" key={item.id}>
                  <img src={item.image} alt={item.title} />
                  <div>
                    <span>{item.date}</span>
                    <h5>{item.title}</h5>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>

        <article className="details-main">
          <div className="article-text">
            {(currentPost.paragraphs || []).map((text, index) => (
              <p key={index}>{text}</p>
            ))}
          </div>

          <div className="tags-row">
            {(currentPost.tags || []).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>

          <div className="post-nav">
            <div className="prev-info">
              <span>{t('blogDetails.previous', 'PREVIOUS')}</span>
              <Link to={`/blogdetails/${previousPost.id}`}>{previousPost.title}</Link>
            </div>
            <Link to="/blog" className="all-posts-btn" aria-label="Back to Blog">
              <FiMoreHorizontal />
            </Link>
          </div>

          <div className="comment-section">
            <h3>{t('blogDetails.leaveComment', 'Leave a comment')}</h3>

            <form onSubmit={handleCommentSubmit}>
              <div className="form-row">
                <input
                  type="text"
                  placeholder={t('blogDetails.namePlaceholder', 'Name')}
                  value={comment.name}
                  onChange={(e) => setComment({ ...comment, name: e.target.value })}
                />
                <input
                  type="email"
                  placeholder={t('blogDetails.emailPlaceholder', 'Email')}
                  value={comment.email}
                  onChange={(e) => setComment({ ...comment, email: e.target.value })}
                />
              </div>

              <textarea
                rows="6"
                placeholder={t('blogDetails.messagePlaceholder', 'Message')}
                value={comment.message}
                onChange={(e) => setComment({ ...comment, message: e.target.value })}
              />

              <button type="submit" disabled={sending}>
                {sending ? 'Sending...' : 'Submit'}
              </button>
            </form>

            {comments.length > 0 && (
              <div className="submitted-comments">
                {comments.map((item, idx) => (
                  <div className="comment-item" key={idx}>
                    <strong>{item.name}</strong>
                    <p>{item.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </article>
      </div>
    </div>
  );
};

export default BlogDetails;