
import sqlite3
import bcrypt
import getpass
import sys

email = "kasie@example.com"

password = getpass.getpass("Enter new password: ")

if len(password) < 8:
    print("Password must contain at least 8 characters.")
    sys.exit()

confirm = getpass.getpass("Confirm new password: ")

if password != confirm:
    print("Passwords do not match.")
    sys.exit()

hashed = bcrypt.hashpw(
    password.encode("utf-8"),
    bcrypt.gensalt()
).decode("utf-8")

connection = sqlite3.connect("tasks.db")
cursor = connection.cursor()

cursor.execute(
    "UPDATE users SET password = ? WHERE email = ?",
    (hashed, email)
)

if cursor.rowcount == 1:
    connection.commit()
    print("Password updated successfully!")
else:
    print("Account not found.")

connection.close()
