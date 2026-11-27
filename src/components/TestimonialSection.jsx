import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import '../Scss/TestimonialSection.scss';

const TestimonialSection = () => {
  const [reviews] = useState([
    {
      id: 1,
      author: 'Pixel-Creative - Customer Support',
      comment:'Thoughtfully crafted pieces, calm minimal presentation, and a seamless shopping experience from start to finish.',
      productId: 1,
      productTitle: '18k Gold Vermeil Lotus Birthstone',
      productPrice: '$60.00',
      productImage:'https://wpbingo-lamora.myshopify.com/cdn/shop/files/product-13-6.webp?v=1767775567&width=1200',
    },
       {
      id: 1,
      author: 'Pixel-Creative - Customer Support',
      comment:'Delicate details, timeless gold tones, and an effortless ordering process from beginning to end.',
      productId: 1,
      productTitle: '18k Gold Vermeil Lotus Birthstone',
      productPrice: '$60.00',
      productImage:'https://wpbingo-lamora.myshopify.com/cdn/shop/files/product-4-2.webp?v=1767772466&width=1080',
    },
  ]);

  const [index, setIndex] = useState(0);

  if (!reviews.length) return null;

  const item = reviews[index] || reviews[0];

  const prev = () => setIndex(index === 0 ? reviews.length - 1 : index - 1);
  const next = () => setIndex(index === reviews.length - 1 ? 0 : index + 1);

  return (
    <section className="testimonial">
      <button className="nav-arrow left" onClick={prev} aria-label="Previous">
        <FiChevronLeft />
      </button>

      <div className="content" key={index}>
        <div className="stars">
          <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
        </div>

        <span className="author">{item.author}</span>

        <blockquote>“{item.comment}”</blockquote>

        <Link to={`/productdetails/${item.productId}`} className="product-box">
          <img src={item.productImage} alt={item.productTitle} />
          <h4>{item.productTitle}</h4>
          <span>{item.productPrice}</span>
        </Link>
      </div>

      <button className="nav-arrow right" onClick={next} aria-label="Next">
        <FiChevronRight />
      </button>
    </section>
  );
};

export default TestimonialSection;