const Book = require("../models/Book");
const fs = require("fs");

exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.find();
    res.status(200).json(books);
  } catch (e) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getBestRatedBooks = async (req, res) => {
  try {
    const books = await Book.find().sort({ averageRating: -1 }).limit(3);
    res.status(200).json(books);
  } catch (e) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getOneBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Not found" });
    res.status(200).json(book);
  } catch (e) {
    res.status(500).json({ message: "Server error" });
  }
};

const computeAverage = (ratings) => {
  if (!ratings.length) return 0;
  const sum = ratings.reduce((acc, r) => acc + r.grade, 0);
  return Math.round((sum / ratings.length) * 10) / 10; // ex: 4.3
};

exports.createBook = async (req, res) => {
  try {
    const bookData = JSON.parse(req.body.book);

    const book = await Book.create({
      ...bookData,
      userId: req.auth.userId,
      imageUrl: `${req.protocol}://${req.get("host")}/images/${req.file.filename}`,
      ratings: [],
      averageRating: 0,
    });

    res.status(201).json(book);
  } catch (e) {
    res.status(400).json({ message: "Create book failed" });
  }
};

exports.modifyBook = async (req, res) => {
  try {
    const existing = await Book.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Not found" });
    if (existing.userId !== req.auth.userId) return res.status(403).json({ message: "Forbidden" });

    let update = req.body;
    if (req.file) {
      // supprimer ancienne image
      const oldFilename = existing.imageUrl.split("/images/")[1];
      fs.unlink(`images/${oldFilename}`, () => {});

      const bookData = JSON.parse(req.body.book);
      update = {
        ...bookData,
        imageUrl: `${req.protocol}://${req.get("host")}/images/${req.file.filename}`,
      };
    }

    await Book.updateOne({ _id: req.params.id }, { ...update, _id: req.params.id });
    res.status(200).json({ message: "Book updated" });
  } catch (e) {
    res.status(400).json({ message: "Update failed" });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Not found" });
    if (book.userId !== req.auth.userId) return res.status(403).json({ message: "Forbidden" });

    const filename = book.imageUrl.split("/images/")[1];
    fs.unlink(`images/${filename}`, async () => {
      await Book.deleteOne({ _id: req.params.id });
      res.status(200).json({ message: "Book deleted" });
    });
  } catch (e) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.rateBook = async (req, res) => {
  try {
    const { rating } = req.body; // grade
    const grade = Number(rating);

    if (Number.isNaN(grade) || grade < 0 || grade > 5) {
      return res.status(400).json({ message: "Invalid rating" });
    }

    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Not found" });

    const alreadyRated = book.ratings.some((r) => r.userId === req.auth.userId);
    if (alreadyRated) return res.status(400).json({ message: "Already rated" });

    book.ratings.push({ userId: req.auth.userId, grade });
    book.averageRating = computeAverage(book.ratings);

    await book.save();
    res.status(200).json(book);
  } catch (e) {
    res.status(500).json({ message: "Server error" });
  }
};