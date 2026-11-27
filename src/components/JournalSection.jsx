import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../services/supabase';
import '../Scss/JournalSection.scss';

const JournalSection = () => {
  const { t, i18n } = useTranslation();
  const isAz = i18n.language?.toLowerCase().startsWith('az');
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const loadPosts = async () => {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .order('id', { ascending: true })
        .limit(3);

      if (error) {
        console.error('Error loading journal posts:', error);
      } else if (data) {
        const mapped = data.map((p) => ({
          id: p.id,
          title: isAz ? p.title_az || p.title_en : p.title_en,
          date: isAz ? p.date_az || p.date_en : p.date_en,
          image: p.image,
        }));
      }
    };

    loadPosts();
  }, [isAz]);

  return (
    <section className="journal">
      <h2>{t('journal.title', 'From The Journal')}</h2>

      <div className="journal-grid">
        {posts.map((post) => (
          <Link to={`/blog/${post.id}`} className="journal-card" key={post.id}>
            <div className="img-wrap">
              <img src={post.image} alt={post.title} />
            </div>
            <h3>{post.title}</h3>
            <span>{post.date}</span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default JournalSection;