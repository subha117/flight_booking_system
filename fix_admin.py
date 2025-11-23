#!/usr/bin/env python3
"""
Quick script to ensure admin user has admin role
"""
import sys
import os

# Add the app directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app, db
from app.models import User

def fix_admin_role():
    app = create_app()
    
    with app.app_context():
        # Update admin user to have admin role
        admin = User.query.filter_by(email='admin@example.com').first()
        
        if admin:
            admin.role = 'admin'
            db.session.commit()
            print(f"✓ Updated {admin.email} to admin role")
        else:
            print("✗ Admin user not found")
            
        # Print all users and their roles for verification
        print("\nCurrent users:")
        users = User.query.all()
        for user in users:
            print(f"  - {user.email}: role={user.role}, is_admin={user.is_admin()}")

if __name__ == "__main__":
    fix_admin_role()
