import React, { useState } from 'react';
import styles from './Reviews.module.css';

const Reviews = () => {

  const [reviews, setReviews] = useState([
    { id: 1, product: 'iPhone 15 Pro', customer: 'Rahul Sharma', rating: 5, comment: 'Absolutely love this phone! The camera is mind-blowing.', date: '2026-08-07', status: 'Approved' },
    { id: 2, product: 'Samsung Galaxy S24', customer: 'Priya Patel', rating: 3, comment: 'Average battery life. Charging takes too long.', date: '2026-08-06', status: 'Pending' },
    { id: 3, product: 'MacBook Air M3', customer: 'Amit Kumar', rating: 1, comment: 'Defective piece received. Screen has a dead pixel. Very disappointed.', date: '2026-08-05', status: 'Flagged' },
    { id: 4, product: 'Sony WH-1000XM5', customer: 'Sneha Reddy', rating: 5, comment: 'Best noise cancellation ever! Worth every penny.', date: '2026-08-04', status: 'Approved' },
    { id: 5, product: 'Apple Watch S9', customer: 'Vikram Singh', rating: 4, comment: 'Good but too expensive for what it offers.', date: '2026-08-03', status: 'Pending' },
    { id: 6, product: 'Dell XPS 16', customer: 'Ananya Gupta', rating: 2, comment: 'Heating issue while gaming. Not as expected.', date: '2026-08-02', status: 'Flagged' },
    { id: 7, product: 'Boat Airdopes', customer: 'Rohit Mehta', rating: 5, comment: 'Best budget earphones. Great bass!', date: '2026-08-01', status: 'Approved' },
  ]);

  const [filterRating, setFilterRating] = useState('all');

 
  const reviewStats = {
    total: reviews.length,
    average: (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1),
    fiveStar: reviews.filter(r => r.rating === 5).length,
    oneStar: reviews.filter(r => r.rating === 1).length,
    pending: reviews.filter(r => r.status === 'Pending').length,
    flagged: reviews.filter(r => r.status === 'Flagged').length,
  };

  const filteredReviews = reviews.filter(review => {
    if (filterRating === 'all') return true;
    if (filterRating === 'pending') return review.status === 'Pending';
    if (filterRating === 'flagged') return review.status === 'Flagged';
    if (filterRating === 'approved') return review.status === 'Approved';
    return review.rating === parseInt(filterRating);
  });

 
  const handleApprove = (id) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, status: 'Approved' } : r));
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      setReviews(prev => prev.filter(r => r.id !== id));
    }
  };

  const handleFlag = (id) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, status: 'Flagged' } : r));
  };

  
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <i key={i} className={`fas fa-star ${i <= rating ? styles.starFilled : styles.starEmpty}`}></i>
      );
    }
    return stars;
  };

  const getStatusClass = (status) => {
    const map = {
      'Approved': styles.statusApproved,
      'Pending': styles.statusPending,
      'Flagged': styles.statusFlagged,
    };
    return `${styles.statusBadge} ${map[status] || ''}`;
  };

  return (
    <div className={styles.reviewsContainer}>

      <section className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Reviews</div>
          <div className={styles.statValue}>{reviewStats.total}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Average Rating</div>
          <div className={styles.statValue} style={{ color: '#f59e0b' }}>{reviewStats.average} ★</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>5-Star Reviews</div>
          <div className={styles.statValue} style={{ color: '#22c55e' }}>{reviewStats.fiveStar}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>1-Star Reviews</div>
          <div className={styles.statValue} style={{ color: '#ef4444' }}>{reviewStats.oneStar}</div>
        </div>
      </section>

    
      <div className={styles.filterTabs}>
        <button 
          className={`${styles.filterTab} ${filterRating === 'all' ? styles.filterTabActive : ''}`}
          onClick={() => setFilterRating('all')}
        >
          All ({reviewStats.total})
        </button>
        <button 
          className={`${styles.filterTab} ${filterRating === 'pending' ? styles.filterTabActive : ''}`}
          onClick={() => setFilterRating('pending')}
        >
          Pending ({reviewStats.pending})
        </button>
        <button 
          className={`${styles.filterTab} ${filterRating === 'flagged' ? styles.filterTabActive : ''}`}
          onClick={() => setFilterRating('flagged')}
        >
          Flagged ({reviewStats.flagged})
        </button>
        <button 
          className={`${styles.filterTab} ${filterRating === 'approved' ? styles.filterTabActive : ''}`}
          onClick={() => setFilterRating('approved')}
        >
          Approved
        </button>
        {[5,4,3,2,1].map(num => (
          <button 
            key={num}
            className={`${styles.filterTab} ${filterRating === num.toString() ? styles.filterTabActive : ''}`}
            onClick={() => setFilterRating(num.toString())}
          >
            {num} ★
          </button>
        ))}
      </div>

   
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <span className={styles.cardTitle}>Customer Reviews</span>
          <span className={styles.textMuted}>Manage feedback</span>
        </div>
        <div className={styles.tableWrapper}>
          <table className={styles.reviewTable}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Customer</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReviews.length === 0 ? (
                <tr>
                  <td colSpan="7" className={styles.emptyRow}>No reviews found</td>
                </tr>
              ) : (
                filteredReviews.map((review) => (
                  <tr key={review.id}>
                    <td><span className={styles.orderId}>{review.product}</span></td>
                    <td>{review.customer}</td>
                    <td>
                      <div className={styles.starWrapper}>
                        {renderStars(review.rating)}
                      </div>
                    </td>
                    <td className={styles.reviewComment}>{review.comment}</td>
                    <td>
                      <span className={getStatusClass(review.status)}>{review.status}</span>
                    </td>
                    <td>{review.date}</td>
                    <td>
                      <div className={styles.actionGroup}>
                        {review.status !== 'Approved' && (
                          <button 
                            className={`${styles.actionBtn} ${styles.approveBtn}`}
                            onClick={() => handleApprove(review.id)}
                            title="Approve"
                          >
                            <i className="fas fa-check"></i>
                          </button>
                        )}
                        {review.status !== 'Flagged' && (
                          <button 
                            className={`${styles.actionBtn} ${styles.flagBtn}`}
                            onClick={() => handleFlag(review.id)}
                            title="Flag as Spam"
                          >
                            <i className="fas fa-flag"></i>
                          </button>
                        )}
                        <button 
                          className={`${styles.actionBtn} ${styles.danger}`}
                          onClick={() => handleDelete(review.id)}
                          title="Delete"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reviews;