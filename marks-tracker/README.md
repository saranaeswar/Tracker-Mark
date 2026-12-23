# Marks Tracker 3.0.0
Load this folder at chrome://extensions (Developer mode, Load unpacked), then refresh the quiz site
and open a completed quiz. Data stays in this browser. Requests made by web workers or service
workers cannot be read.

Results that the quiz site hides are saved too and labelled HIDDEN. Treat those scores as unofficial.

The popup follows your system Light/Dark preference automatically (`Auto`). Use the theme button
in the popup header to cycle between `Auto`, `Light`, and `Dark`; your choice is saved locally
and preserved even when clearing quiz results.
