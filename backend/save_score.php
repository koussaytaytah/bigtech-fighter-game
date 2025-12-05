
<?php
include "db.php";
$u=$_POST['username']; $s=$_POST['score'];
mysqli_query($conn,"INSERT INTO scores(username,score) VALUES('$u','$s')");
echo "Score Saved";
?>
