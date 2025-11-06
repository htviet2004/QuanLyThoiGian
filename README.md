# Task Management Interface

This project is a simple task management interface built using Django, HTML, CSS, and JavaScript. It allows users to add, delete, and edit tasks, as well as display their statuses (incomplete/completed).

## Features

- Add new tasks
- Edit existing tasks
- Delete tasks
- Mark tasks as complete or incomplete
- User-friendly interface

## Setup Instructions

1. **Clone the repository:**
   ```
   git clone <repository-url>
   cd django-task-manager
   ```

2. **Create a virtual environment:**
   ```
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   ```

3. **Install the required packages:**
   ```
   pip install -r requirements.txt
   ```

4. **Run the migrations:**
   ```
   python manage.py migrate
   ```

5. **Start the development server:**
   ```
   python manage.py runserver
   ```

6. **Access the application:**
   Open your web browser and go to `http://127.0.0.1:8000/`.

## Technologies Used

- Django
- HTML
- CSS
- JavaScript

## License

This project is licensed under the MIT License.