const PDFDocument = require("pdfkit");

const generateEventReportPDF = (reportData, event, feedbacks) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];

      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => {
        const pdfBuffer = Buffer.concat(buffers);
        resolve(pdfBuffer);
      });
      doc.on("error", reject);

      // Header
      doc
        .fontSize(24)
        .font("Helvetica-Bold")
        .text("EVENT REPORT", { align: "center" })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Generated on: ${new Date().toLocaleString()}`, {
          align: "center",
        })
        .moveDown(2);

      // Event Details Section
      doc
        .fontSize(16)
        .font("Helvetica-Bold")
        .text("EVENT DETAILS")
        .moveDown(0.5);

      doc
        .fontSize(11)
        .font("Helvetica-Bold")
        .text("Event Title: ", { continued: true })
        .font("Helvetica")
        .text(event.title)
        .moveDown(0.3);

      doc
        .font("Helvetica-Bold")
        .text("Event Type: ", { continued: true })
        .font("Helvetica")
        .text(event.eventType.toUpperCase())
        .moveDown(0.3);

      doc
        .font("Helvetica-Bold")
        .text("Date: ", { continued: true })
        .font("Helvetica")
        .text(new Date(event.date).toLocaleDateString())
        .moveDown(0.3);

      if (event.time) {
        doc
          .font("Helvetica-Bold")
          .text("Time: ", { continued: true })
          .font("Helvetica")
          .text(event.time)
          .moveDown(0.3);
      }

      doc
        .font("Helvetica-Bold")
        .text("Venue: ", { continued: true })
        .font("Helvetica")
        .text(event.venue || "N/A")
        .moveDown(0.3);

      doc
        .font("Helvetica-Bold")
        .text("Organizer: ", { continued: true })
        .font("Helvetica")
        .text(event.creator?.name || "N/A")
        .moveDown(0.3);

      if (event.description) {
        doc
          .font("Helvetica-Bold")
          .text("Description: ")
          .font("Helvetica")
          .text(event.description, { width: 500 })
          .moveDown(1);
      }

      // Statistics Section
      doc.fontSize(16).font("Helvetica-Bold").text("STATISTICS").moveDown(0.5);

      doc
        .fontSize(11)
        .font("Helvetica-Bold")
        .text("Total Registrations: ", { continued: true })
        .font("Helvetica")
        .text(reportData.totalRegistrations?.toString() || "0")
        .moveDown(0.3);

      doc
        .font("Helvetica-Bold")
        .text("Total Attendance: ", { continued: true })
        .font("Helvetica")
        .text(reportData.attendanceCount?.toString() || "0")
        .moveDown(0.3);

      const attendanceRate =
        reportData.totalRegistrations > 0
          ? (
              (reportData.attendanceCount / reportData.totalRegistrations) *
              100
            ).toFixed(1)
          : 0;

      doc
        .font("Helvetica-Bold")
        .text("Attendance Rate: ", { continued: true })
        .font("Helvetica")
        .text(`${attendanceRate}%`)
        .moveDown(0.3);

      doc
        .font("Helvetica-Bold")
        .text("Average Rating: ", { continued: true })
        .font("Helvetica")
        .text(`${reportData.averageFeeding?.toFixed(2) || "N/A"} / 5.0`)
        .moveDown(0.3);

      doc
        .font("Helvetica-Bold")
        .text("Total Feedback Responses: ", { continued: true })
        .font("Helvetica")
        .text(feedbacks?.length?.toString() || "0")
        .moveDown(1.5);

      // Feedback Section
      if (feedbacks && feedbacks.length > 0) {
        doc
          .fontSize(16)
          .font("Helvetica-Bold")
          .text("FEEDBACK SUMMARY")
          .moveDown(0.5);

        // Rating Distribution
        const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        feedbacks.forEach((f) => {
          if (f.rating >= 1 && f.rating <= 5) {
            ratingCounts[f.rating]++;
          }
        });

        doc.fontSize(11).font("Helvetica-Bold").text("Rating Distribution:");
        doc.moveDown(0.2);

        for (let i = 5; i >= 1; i--) {
          const count = ratingCounts[i];
          const percentage =
            feedbacks.length > 0
              ? ((count / feedbacks.length) * 100).toFixed(1)
              : 0;
          doc
            .font("Helvetica")
            .text(`  ${i} Star${i > 1 ? "s" : ""}: ${count} (${percentage}%)`);
        }
        doc.moveDown(1);

        // Individual Feedback Comments
        doc
          .fontSize(14)
          .font("Helvetica-Bold")
          .text("Feedback Comments")
          .moveDown(0.5);

        feedbacks.slice(0, 10).forEach((feedback, index) => {
          if (doc.y > 700) {
            doc.addPage();
          }

          doc
            .fontSize(10)
            .font("Helvetica-Bold")
            .text(`Feedback #${index + 1} - Rating: ${feedback.rating}/5`)
            .moveDown(0.2);

          if (feedback.comments) {
            doc
              .font("Helvetica")
              .text(`Comments: ${feedback.comments}`, { width: 500 })
              .moveDown(0.2);
          }

          if (feedback.suggestions) {
            doc
              .font("Helvetica")
              .text(`Suggestions: ${feedback.suggestions}`, { width: 500 })
              .moveDown(0.5);
          }
        });

        if (feedbacks.length > 10) {
          doc
            .fontSize(10)
            .font("Helvetica-Oblique")
            .text(`... and ${feedbacks.length - 10} more feedback responses`)
            .moveDown(1);
        }
      }

      // Summary Section (if manual report)
      if (reportData.summary || reportData.outcome || reportData.learnings) {
        if (doc.y > 650) {
          doc.addPage();
        }

        doc
          .fontSize(16)
          .font("Helvetica-Bold")
          .text("REPORT SUMMARY")
          .moveDown(0.5);

        if (reportData.summary) {
          doc
            .fontSize(11)
            .font("Helvetica-Bold")
            .text("Summary:")
            .moveDown(0.2)
            .font("Helvetica")
            .text(reportData.summary, { width: 500 })
            .moveDown(0.5);
        }

        if (reportData.outcome) {
          doc
            .font("Helvetica-Bold")
            .text("Outcome:")
            .moveDown(0.2)
            .font("Helvetica")
            .text(reportData.outcome, { width: 500 })
            .moveDown(0.5);
        }

        if (reportData.learnings) {
          doc
            .font("Helvetica-Bold")
            .text("Key Learnings:")
            .moveDown(0.2)
            .font("Helvetica")
            .text(reportData.learnings, { width: 500 })
            .moveDown(1);
        }
      }

      // Footer
      const pages = doc.bufferedPageRange();
      for (let i = 0; i < pages.count; i++) {
        doc.switchToPage(i);
        doc
          .fontSize(8)
          .font("Helvetica")
          .text(`Page ${i + 1} of ${pages.count}`, 50, doc.page.height - 50, {
            align: "center",
          });
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateEventReportPDF };
