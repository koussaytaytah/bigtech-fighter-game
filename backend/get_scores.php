
<?php
include "db.php";
$res=mysqli_query($conn,"SELECT * FROM scores ORDER BY score DESC LIMIT 5");
$a=[]; while($r=mysqli_fetch_assoc($res)) $a[]=$r;
echo json_encode($a);
?>
