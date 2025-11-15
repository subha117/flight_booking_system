from datetime import datetime
from app import db

class Payment(db.Model):
    __tablename__ = 'payments'
    
    id = db.Column(db.Integer, primary_key=True)
    booking_id = db.Column(db.Integer, db.ForeignKey('bookings.id'), nullable=False)
    method = db.Column(db.String(20), nullable=False)  # CARD, WALLET, MOCK
    amount = db.Column(db.Float, nullable=False)
    currency = db.Column(db.String(3), default='USD')
    status = db.Column(db.String(20), default='INITIATED')  # INITIATED, SUCCESS, FAILED
    txn_ref = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'method': self.method,
            'amount': self.amount,
            'currency': self.currency,
            'status': self.status,
            'txn_ref': self.txn_ref,
            'created_at': self.created_at.isoformat()
        }
