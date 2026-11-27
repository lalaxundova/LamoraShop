import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { supabase } from '../services/supabase';
import '../Scss/Blog.scss';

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

const Blog = () => {
  const { t, i18n } = useTranslation();
  const isAz = i18n.language?.toLowerCase().startsWith('az');

  const [posts, setPosts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeTag, setActiveTag] = useState('');

  useEffect(() => {
    const loadBlog = async () => {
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
            categoryEn: p.category_en,
            categoryAz: p.category_az,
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

    loadBlog();
  }, [isAz]);

  const allLabel = t('blog.cat.all', 'All');
  const categories = [
    allLabel,
    ...(dbCategories.length > 0
      ? dbCategories.map((c) => (isAz ? c.title_az || c.title_en : c.title_en))
      : [
          t('blog.cat.bridal', 'Bridal Jewelry'),
          t('blog.cat.diamonds', 'Diamonds'),
          t('blog.cat.earrings', 'Earrings'),
          t('blog.cat.pearls', 'Pearls'),
          t('blog.cat.storage', 'Storage Tips'),
          t('blog.cat.uncategorized', 'Uncategorized'),
        ]),
  ];

  const tags = Array.from(
    new Set([
      ...posts.flatMap((p) => p.tags || []),
      t('blog.tag.camping', 'Camping Fitness'),
      t('blog.tag.food', 'Food'),
      t('blog.tag.lifestyle', 'Life Style'),
      t('blog.tag.minimal', 'Minimal'),
      t('blog.tag.survival', 'Survival Tips'),
      t('blog.tag.travel', 'Travel Stories'),
    ])
  );

  const filtered = posts.filter((post) => {
    const matchSearch =
      (post.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (post.excerpt || '').toLowerCase().includes(search.toLowerCase());
    const matchCategory =
      activeCategory === 'All' ||
      activeCategory === allLabel ||
      post.category === activeCategory ||
      post.categoryEn === activeCategory ||
      post.categoryAz === activeCategory;
    const matchTag = !activeTag || (post.tags || []).includes(activeTag);
    return matchSearch && matchCategory && matchTag;
  });

  const mainPost = filtered[0];
  const subPosts = filtered.slice(1);

  return (
    <div className="blog-page">
      <div className="blog-layout">
        <main className="blog-content">
          {loading ? (
            <p className="empty-state">{t('common.loading', 'Loading...')}</p>
          ) : filtered.length === 0 ? (
            <p className="empty-state">
              {t('blog.emptyState', 'No posts found.')}
            </p>
          ) : (
            <>
              {mainPost && (
                <article className="post-card main-post">
                  <div className="post-img">
                    <Link to={`/blogdetails/${mainPost.id}`}>
                      <img src={mainPost.image} alt={mainPost.title} />
                    </Link>
                    <span className="post-date">{mainPost.date}</span>
                  </div>

                  <span className="post-category">{mainPost.category}</span>
                  <h2>
                    <Link to={`/blogdetails/${mainPost.id}`}>{mainPost.title}</Link>
                  </h2>
                  <p>{mainPost.excerpt}</p>

                  <Link to={`/blogdetails/${mainPost.id}`} className="read-more">
                    {t('blog.readMore', 'Read More')}
                  </Link>
                </article>
              )}

              {subPosts.length > 0 && (
                <div className="post-grid">
                  {subPosts.map((post) => (
                    <article className="post-card" key={post.id}>
                      <div className="post-img">
                        <Link to={`/blogdetails/${post.id}`}>
                          <img src={post.image} alt={post.title} />
                        </Link>
                        <span className="post-date">{post.date}</span>
                      </div>

                      <span className="post-category">{post.category}</span>
                      <h3>
                        <Link to={`/blogdetails/${post.id}`}>{post.title}</Link>
                      </h3>
                      <p>{post.excerpt}</p>

                      <Link to={`/blogdetails/${post.id}`} className="read-more">
                        {t('blog.readMore', 'Read More')}
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </main>

        <aside className="blog-sidebar">
          <div className="sidebar-widget">
            <h4>{t('blog.searchTitle', 'Search')}</h4>
            <div className="search-box">
              <input
                type="text"
                placeholder={t('blog.searchPlaceholder', 'Search...')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <FiSearch />
            </div>
          </div>

          <div className="sidebar-widget">
            <h4>{t('blog.categoriesTitle', 'Categories')}</h4>
            <ul>
              {categories.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    className={activeCategory === cat ? 'active' : ''}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="sidebar-widget">
            <h4>{t('blog.relatedTitle', 'Related Articles')}</h4>
            <div className="related-posts">
              {posts.map((item) => (
                <Link to={`/blogdetails/${item.id}`} className="related-post" key={item.id}>
                  <img src={item.image} alt={item.title} />
                  <div>
                    <span>{item.date}</span>
                    <h5>{item.title}</h5>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="sidebar-widget">
            <h4>{t('blog.tagsTitle', 'Articles Tags')}</h4>
            <div className="tags-list">
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={activeTag === tag ? 'active' : ''}
                  onClick={() => setActiveTag(activeTag === tag ? '' : tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Blog;