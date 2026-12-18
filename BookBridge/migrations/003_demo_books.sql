INSERT INTO books (owner_id,title,author,category,condition,description,available) VALUES
('community-demo','The Alchemist','Paulo Coelho','Fiction','Good','A popular inspirational novel about following dreams and finding purpose.',true),
('community-demo','Wings of Fire','A. P. J. Abdul Kalam','Non-Fiction','Like New','An inspiring autobiography about learning, science and determination.',true),
('community-demo','Engineering Mathematics','B. S. Grewal','Academic','Used','Reference book useful for engineering mathematics and problem practice.',true),
('community-demo','Let Us C','Yashavant Kanetkar','Technology','Good','Beginner-friendly C programming reference for students and lab practice.',true),
('community-demo','Atomic Habits','James Clear','Non-Fiction','Like New','Practical ideas for building good habits and improving every day.',true),
('community-demo','Data Structures Through C','Yashavant Kanetkar','Technology','Good','Study and practice reference for common data structures and algorithms.',true)
ON CONFLICT DO NOTHING;