import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '../services/supabase';
import '../Scss/FAQ.scss';

const FAQ = () => {
  const { t, i18n } = useTranslation();
  const [faqData, setFaqData] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAz = i18n.language?.toLowerCase().startsWith('az');

  useEffect(() => {
    const fetchFaqs = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('faqs')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        console.error('Error fetching FAQs:', error);
      } else if (data) {
        setFaqData(data);
        if (data.length > 0) {
          setOpenId(data[0].id);
        }
      }
      setLoading(false);
    };

    fetchFaqs();
  }, []);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="faq-section">
      <div className="faq-container">
        <h1>{t('faq.title', 'Frequently Asked Questions.')}</h1>

        {loading ? (
          <p className="faq-loading">{t('common.loading', 'Loading...')}</p>
        ) : (
          <div className="faq-list">
            {faqData.map((item) => {
              const isOpen = openId === item.id;
              const question = isAz
                ? item.question_az || item.question_en
                : item.question_en;
              const answer = isAz
                ? item.answer_az || item.answer_en
                : item.answer_en;

              return (
                <div
                  className={`faq-item ${isOpen ? 'open' : ''}`}
                  key={item.id}
                >
                  <button
                    type="button"
                    className="faq-question"
                    aria-expanded={isOpen}
                    onClick={() => toggleItem(item.id)}
                  >
                    <span>{question}</span>
                    <span className="faq-icon">+</span>
                  </button>

                  <div className="faq-answer-wrapper">
                    <div className="faq-answer-inner">
                      <p>{answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default FAQ;